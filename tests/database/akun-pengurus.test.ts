import { desc, eq, sql } from 'drizzle-orm'
import { beforeAll, beforeEach, expect, it } from 'vitest'
import {
  activateAccount,
  addAccount as createByAdmin,
  deactivateAccount,
  resetPassword,
  updateAccount,
} from '@/features/accounts/actions'
import { getAccount, getAccounts, getRoleOptions } from '@/features/accounts/queries'
import { accountFilters } from '@/features/accounts/schema'
import { statusOf } from '@/features/accounts/status'
import { idle } from '@/server/action/state'
import { ADMIN_ROLE_ID } from '@/server/auth/permissions'
import { currentSession } from '@/server/auth/session'
import { db } from '@/server/db'
import { auditLog, twoFactors, users } from '@/server/db/schema'
import {
  addAccount,
  addRole,
  describeDatabase,
  enter,
  enterAsAdmin,
  PASSWORD,
  resetDatabase,
} from './bantuan'
import { form, open } from './peramban'

const lastEntry = async () => {
  const [entry] = await db.select().from(auditLog).orderBy(desc(auditLog.id)).limit(1)
  return entry
}
const change = (id: string, values: Partial<typeof users.$inferInsert>) =>
  db.update(users).set(values).where(eq(users.id, id))
const labelOf = async (id: string) => statusOf((await getAccount(id))!).label
const namesFor = async (filters: Record<string, string>) =>
  (await getAccounts(accountFilters.parse(filters))).map(({ name }) => name)

describeDatabase('PRN-06 kelola akun pengurus', () => {
  let admin: Awaited<ReturnType<typeof enterAsAdmin>>
  let roleId: string

  beforeAll(async () => {
    await resetDatabase()
    admin = await enterAsAdmin()
    roleId = await addRole('Notulis', ['meetings.view'])
  })

  beforeEach(() => {
    open(admin.browser)
  })

  /** Akun yang dibuat lewat form Ketua, beserta kata sandi sementaranya. */
  async function create(values: Record<string, string>) {
    const state = await createByAdmin(idle, form({ name: '[CONTOH] Rani', roleId, ...values }))
    if (state.status !== 'ok') throw new Error(JSON.stringify(state))
    const [account] = await db.select().from(users).where(eq(users.email, state.data.email))
    return { ...account!, password: state.data.password, until: state.data.until }
  }

  it('akun baru masuk dengan kata sandi sementara, lalu wajib menggantinya', async () => {
    const account = await create({ email: ' Rani@Contoh.test ', endsOn: '2099-06-30' })
    expect(account.password).toMatch(/^([a-z0-9]{4}-){3}[a-z0-9]{4}$/)
    expect(await lastEntry()).toMatchObject({
      action: 'account.create',
      actorId: admin.id,
      entityId: account.id,
      after: {
        name: '[CONTOH] Rani',
        email: 'r•••@contoh.test',
        role: 'Notulis',
        endsOn: '2099-06-30',
      },
    })
    expect(JSON.stringify(await lastEntry())).not.toContain(account.password)
    expect(await labelOf(account.id)).toBe('Belum dipakai')

    await enter(account.email, account.password)
    expect(await currentSession()).toMatchObject({
      role: { name: 'Notulis', isAdmin: false },
      setup: ['password'],
    })
    open(admin.browser)
    expect(await getAccount(account.id)).toMatchObject({ devices: 1, own: false })
    expect((await getAccount(account.id))!.lastSignInAt).toBeInstanceOf(Date)
  })

  it('kata sandi sementara tidak berlaku setelah tujuh hari', async () => {
    const account = await create({ email: 'telat@contoh.test' })
    const days = (account.until.getTime() - Date.now()) / 86_400_000
    expect(days).toBeGreaterThan(6.9)
    expect(days).toBeLessThanOrEqual(7)

    await change(account.id, { temporaryUntil: sql`now() - interval '1 second'` as never })
    expect(await labelOf(account.id)).toBe('Perlu sandi baru')
    await enter(account.email, account.password)
    expect(await currentSession()).toBeNull()
  })

  it('peran Admin tidak bisa diberikan, juga lewat permintaan buatan sendiri', async () => {
    const refused = { status: 'error', fields: { roleId: 'Peran ini tidak bisa dipilih.' } }
    const values = { name: '[CONTOH] Kedua', email: 'kedua@contoh.test', roleId: ADMIN_ROLE_ID }
    expect(await createByAdmin(idle, form(values))).toMatchObject(refused)
    const { id } = await addAccount('biasa@contoh.test', [])
    expect(await updateAccount(idle, form({ ...values, id }))).toMatchObject(refused)
    expect(await getRoleOptions()).not.toContainEqual(
      expect.objectContaining({ id: ADMIN_ROLE_ID }),
    )
  })

  it('email yang sudah dipakai dan tanggal yang sudah lewat ditolak di isiannya', async () => {
    const values = { name: '[CONTOH] Dimas', email: 'dimas@contoh.test', roleId }
    const taken = { email: 'KETUA@contoh.test' }
    expect(await createByAdmin(idle, form({ ...values, ...taken }))).toMatchObject({
      fields: { email: 'Email ini sudah dipakai akun lain.' },
    })
    expect(await createByAdmin(idle, form({ ...values, endsOn: '2020-01-01' }))).toMatchObject({
      fields: { endsOn: 'Tanggal ini sudah lewat.' },
    })
    expect(await db.$count(users, eq(users.email, values.email))).toBe(0)
  })

  it('hanya yang berubah yang dicatat, dengan nama perannya', async () => {
    const { id, name, email, roleId: before } = await addAccount('pindah@contoh.test', [])
    const values = { id, name, email, roleId, endsOn: '' }
    expect(await updateAccount(idle, form(values))).toMatchObject({ message: 'Tersimpan.' })
    expect(await lastEntry()).toMatchObject({
      action: 'account.update',
      before: { role: 'Peran pindah@contoh.test' },
      after: { role: 'Notulis' },
    })
    expect(Object.keys((await lastEntry())!.after!)).toEqual(['role'])
    expect(before).not.toBe(roleId)
    expect(await updateAccount(idle, form(values))).toMatchObject({
      message: 'Tidak ada yang berubah.',
    })
  })

  it('PRN-07 akun yang dinonaktifkan langsung keluar dan tidak bisa masuk lagi', async () => {
    const { id, email } = await addAccount('berhenti@contoh.test', [])
    const browser = await enter(email)
    expect(await currentSession()).not.toBeNull()

    open(admin.browser)
    expect(await deactivateAccount(idle, form({ id }))).toMatchObject({ status: 'ok' })
    expect(await lastEntry()).toMatchObject({ action: 'account.deactivate', entityId: id })
    expect(await labelOf(id)).toBe('Nonaktif')
    open(browser)
    expect(await currentSession()).toBeNull()
    await enter(email)
    expect(await currentSession()).toBeNull()

    open(admin.browser)
    expect(await activateAccount(idle, form({ id }))).toMatchObject({ status: 'ok' })
    expect(await lastEntry()).toMatchObject({ action: 'account.activate', entityId: id })
    await enter(email)
    expect(await currentSession()).not.toBeNull()
  })

  it('akun yang masa tugasnya lewat perlu tanggal baru sebelum diaktifkan', async () => {
    const { id, name, email } = await addAccount('usai@contoh.test', [])
    await change(id, { endsOn: '2020-01-01' })
    expect(await labelOf(id)).toBe('Berakhir')
    await enter(email)
    expect(await currentSession()).toBeNull()

    open(admin.browser)
    await deactivateAccount(idle, form({ id }))
    expect(await activateAccount(idle, form({ id }))).toMatchObject({
      message: 'Masa tugasnya sudah lewat. Ubah dulu tanggalnya, lalu simpan.',
    })
    // Tanggal lama yang tidak diubah tidak menghalangi perubahan lain.
    const values = { id, name: '[CONTOH] Usai', email, roleId, endsOn: '2020-01-01' }
    expect(await updateAccount(idle, form(values))).toMatchObject({ status: 'ok' })
    expect(await updateAccount(idle, form({ ...values, name, endsOn: '' }))).toMatchObject({
      status: 'ok',
    })
    expect(await activateAccount(idle, form({ id }))).toMatchObject({ status: 'ok' })
  })

  it('S-08 mengatur ulang kata sandi orang lain memakai kata sandi Ketua sendiri', async () => {
    const { id, email } = await addAccount('lupa@contoh.test', [])
    await change(id, { twoFactorEnabled: true })
    await db.insert(twoFactors).values({ userId: id, secret: 'contoh', backupCodes: 'contoh' })
    expect(await resetPassword(idle, form({ id, password: 'bukan ini' }))).toMatchObject({
      fields: { password: expect.any(String) },
    })

    const kept = await resetPassword(idle, form({ id, password: PASSWORD }))
    expect(kept.status).toBe('ok')
    expect(await getAccount(id)).toMatchObject({ twoFactorEnabled: true, mustChangePassword: true })
    expect(await lastEntry()).toMatchObject({
      action: 'account.password-reset',
      after: { twoFactorRemoved: false },
    })

    const values = { id, password: PASSWORD, removeTwoFactor: 'on' }
    const state = await resetPassword(idle, form(values))
    if (state.status !== 'ok') throw new Error(JSON.stringify(state))
    expect(await lastEntry()).toMatchObject({ after: { twoFactorRemoved: true } })
    expect(await db.$count(twoFactors, eq(twoFactors.userId, id))).toBe(0)
    expect(JSON.stringify(await lastEntry())).not.toContain(state.data.password)

    await enter(email)
    expect(await currentSession()).toBeNull()
    await enter(email, state.data.password)
    expect(await currentSession()).toMatchObject({ setup: ['password'] })
  })

  it('PRN-02 akun Ketua hanya bisa diganti nama dan emailnya', async () => {
    const { id, email } = admin
    const values = { id, name: '[CONTOH] Ketua', email }
    expect(await updateAccount(idle, form(values))).toMatchObject({ message: 'Tersimpan.' })
    for (const [field, value] of Object.entries({ roleId, endsOn: '2099-01-01' })) {
      expect(await updateAccount(idle, form({ ...values, [field]: value }))).toMatchObject({
        message: 'Peran dan masa tugas Ketua hanya berubah lewat serah jabatan.',
      })
    }
    expect(await deactivateAccount(idle, form({ id }))).toMatchObject({ status: 'error' })
    expect(await resetPassword(idle, form({ id, password: PASSWORD }))).toMatchObject({
      message: 'Ganti kata sandi Ketua lewat Akun saya.',
    })
    expect(await getAccount(id)).toMatchObject({ own: true, active: true })
  })

  it('daftarnya disaring menurut nama, email, peran, dan status', async () => {
    const { id } = await create({ name: '[CONTOH] Sari 100%', email: 'sari@contoh.test' })
    expect(await namesFor({ cari: 'sari contoh' })).toEqual(['[CONTOH] Sari 100%'])
    // Tanda persen dicari apa adanya, bukan berarti "apa saja".
    expect(await namesFor({ cari: '%' })).toEqual(['[CONTOH] Sari 100%'])
    expect(await namesFor({ cari: 'sari', peran: ADMIN_ROLE_ID })).toEqual([])
    expect(await namesFor({ cari: 'sari', peran: roleId })).toHaveLength(1)
    expect(await namesFor({ peran: 'bukan nomor', status: 'apa saja' })).toEqual(await namesFor({}))
    expect((await namesFor({}))[0]).toBe('[CONTOH] Ketua')

    await deactivateAccount(idle, form({ id }))
    expect(await namesFor({ cari: 'sari' })).toEqual([])
    expect(await namesFor({ cari: 'sari', status: 'nonaktif' })).toHaveLength(1)
    expect(await namesFor({ cari: 'sari', status: 'semua' })).toHaveLength(1)
  })
})
