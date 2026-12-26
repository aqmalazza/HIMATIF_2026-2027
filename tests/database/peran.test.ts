import { desc, eq } from 'drizzle-orm'
import { beforeAll, beforeEach, expect, it } from 'vitest'
import { createRole, deleteRole, updateRole } from '@/features/roles/actions'
import { getRole, getRoles } from '@/features/roles/queries'
import { idle } from '@/server/action/state'
import { ADMIN_ROLE_ID } from '@/server/auth/permissions'
import { currentSession } from '@/server/auth/session'
import { db } from '@/server/db'
import { auditLog, roles, users } from '@/server/db/schema'
import {
  addAccount,
  addRole,
  describeDatabase,
  enter,
  enterAsAdmin,
  openedBy,
  resetDatabase,
} from './bantuan'
import { form, open } from './peramban'

const ticks = (permissions: string[]) => Object.fromEntries(permissions.map((name) => [name, 'on']))
const lastEntry = async () => {
  const [entry] = await db.select().from(auditLog).orderBy(desc(auditLog.id)).limit(1)
  return entry
}

describeDatabase('PRN-03 kelola peran', () => {
  let admin: Awaited<ReturnType<typeof enterAsAdmin>>

  beforeAll(async () => {
    await resetDatabase()
    admin = await enterAsAdmin()
  })

  beforeEach(() => {
    open(admin.browser)
  })

  it('menambah peran beserta haknya, lalu membuka halamannya', async () => {
    const values = { name: 'Notulis', description: 'Menulis notulensi.' }
    const opened = await openedBy(
      createRole(idle, form({ ...values, ...ticks(['meetings.write']) })),
    )
    const [role] = await db.select().from(roles).where(eq(roles.name, 'Notulis'))
    expect(opened).toBe(`/dashboard/peran/${role!.id}`)
    expect(await getRole(role!.id)).toMatchObject({
      description: 'Menulis notulensi.',
      permissions: expect.arrayContaining(['meetings.view', 'meetings.write']),
      accounts: [],
    })
    expect(await lastEntry()).toMatchObject({
      action: 'role.create',
      actorId: admin.id,
      entityId: role!.id,
      entityName: 'Notulis',
      after: { name: 'Notulis', permissions: ['meetings.view', 'meetings.write'] },
    })
  })

  it('namanya tidak boleh kembar, walaupun beda huruf besar', async () => {
    const roleId = await addRole('Bendahara', [])
    const taken = { status: 'error', fields: { name: 'Nama ini sudah dipakai peran lain.' } }
    expect(await createRole(idle, form({ name: 'bendahara' }))).toMatchObject(taken)
    expect(await createRole(idle, form({ name: 'ADMIN' }))).toMatchObject(taken)
    // Mengubah besar kecilnya huruf di nama sendiri tetap boleh.
    expect(await updateRole(idle, form({ id: roleId, name: 'BENDAHARA' }))).toMatchObject({
      status: 'ok',
    })
  })

  it('PRN-07 haknya langsung berlaku untuk pemakainya, tanpa masuk ulang', async () => {
    const writer = await addAccount('penulis@contoh.test', ['posts.view', 'posts.write'])
    const browser = await enter(writer.email)
    const mine = async () => [...(await currentSession())!.permissions].sort()
    expect(await mine()).toEqual(['posts.view', 'posts.write'])

    open(admin.browser)
    const values = { id: writer.roleId, name: 'Penulis', ...ticks(['posts.view', 'events.view']) }
    expect(await updateRole(idle, form(values))).toMatchObject({ status: 'ok' })
    // Yang dicatat hanya yang berubah.
    expect(await lastEntry()).toMatchObject({
      action: 'role.update',
      before: { permissions: ['posts.view', 'posts.write'] },
      after: { name: 'Penulis', permissions: ['posts.view', 'events.view'] },
    })
    expect((await lastEntry())!.after).not.toHaveProperty('description')

    const recorded = await db.$count(auditLog)
    expect(await updateRole(idle, form(values))).toMatchObject({
      message: 'Tidak ada yang berubah.',
    })
    expect(await db.$count(auditLog)).toBe(recorded)

    open(browser)
    expect(await mine()).toEqual(['events.view', 'posts.view'])
  })

  it('peran yang masih dipakai tidak bisa dihapus, juga oleh akun nonaktif', async () => {
    const holder = await addAccount('petugas@contoh.test', ['inventory.view'])
    const { roleId } = holder
    expect((await getRoles()).find(({ id }) => id === roleId)).toMatchObject({ accounts: 1 })
    await db.update(users).set({ active: false }).where(eq(users.id, holder.id))
    expect((await getRoles()).find(({ id }) => id === roleId)).toMatchObject({ accounts: 0 })
    expect(await deleteRole(idle, form({ id: roleId }))).toMatchObject({
      message: 'Peran ini masih dipakai 1 akun. Pindahkan dulu ke peran lain.',
    })

    const next = await addRole('Pengganti', [])
    await db.update(users).set({ roleId: next }).where(eq(users.id, holder.id))
    expect(await openedBy(deleteRole(idle, form({ id: roleId })))).toBe('/dashboard/peran')
    expect(await getRole(roleId)).toBeNull()
    expect(await lastEntry()).toMatchObject({ action: 'role.delete', entityId: roleId })
  })

  it('PRN-01 peran Admin tidak bisa dibuka untuk diubah, diubah, atau dihapus', async () => {
    expect(await getRole(ADMIN_ROLE_ID)).toBeNull()
    const values = { id: ADMIN_ROLE_ID, name: 'Bukan Admin' }
    expect(await updateRole(idle, form(values))).toMatchObject({ status: 'error' })
    expect(await deleteRole(idle, form(values))).toMatchObject({ status: 'error' })
    expect((await getRoles())[0]).toMatchObject({ name: 'Admin', isAdmin: true, accounts: 1 })
  })

  it('situs tidak bisa membuat peran Admin kedua, juga jika kodenya keliru', async () => {
    await expect(db.insert(roles).values({ name: 'Kedua', isAdmin: true })).rejects.toMatchObject({
      cause: { constraint: 'roles_one_admin_key' },
    })
  })

  it('alamat dengan nomor yang salah dianggap tidak ada', async () => {
    for (const id of ['', 'baru', `${ADMIN_ROLE_ID}'`, undefined, ['a']]) {
      expect(await getRole(id)).toBeNull()
    }
  })
})
