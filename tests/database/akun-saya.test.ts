import { desc, eq } from 'drizzle-orm'
import { beforeAll, beforeEach, expect, it, vi } from 'vitest'
import { changePassword, endOtherSessions, endSession, signIn } from '@/features/auth/actions'
import { getDevices, getPreviousSignIn } from '@/features/auth/queries'
import { idle } from '@/server/action/state'
import { setPassword } from '@/server/auth/account'
import { currentSession } from '@/server/auth/session'
import { db } from '@/server/db'
import { auditLog, sessions, users } from '@/server/db/schema'
import { addAccount, describeDatabase, PASSWORD, resetDatabase } from './bantuan'
import { Browser, form, open } from './peramban'

vi.mock('next/headers', () => import('./peramban'))

const NEW_PASSWORD = 'sepatu biru di atas genteng'
const phone = () =>
  new Browser(
    '198.51.100.9',
    'Mozilla/5.0 (Linux; Android 16) Chrome/143.0.0.0 Mobile Safari/537.36',
  )

describeDatabase('MSK-10 Akun saya', () => {
  let account: Awaited<ReturnType<typeof addAccount>>
  const enter = (password = PASSWORD) => signIn(idle, form({ email: account.email, password }))

  beforeAll(async () => {
    await resetDatabase()
    account = await addAccount('notulis@contoh.test', ['meetings.view'])
  })

  beforeEach(async () => {
    open()
    await db.delete(sessions)
    await setPassword(account.id, PASSWORD)
  })

  it('mengganti kata sandi mengeluarkan semua perangkat lain', async () => {
    const other = open(phone())
    await enter()
    open()
    await enter()
    expect(
      await changePassword(idle, form({ current: PASSWORD, next: NEW_PASSWORD })),
    ).toMatchObject({ status: 'ok' })
    expect(await currentSession()).not.toBeNull()
    open(other)
    expect(await currentSession()).toBeNull()
    expect(await enter()).toMatchObject({ status: 'error' })
    expect(await enter(NEW_PASSWORD)).toMatchObject({ status: 'ok' })
  })

  it.each([
    ['kata sandi lama salah', { current: NEW_PASSWORD, next: 'awan kelabu sore hari' }, 'current'],
    ['terlalu pendek', { current: PASSWORD, next: 'pendek' }, 'next'],
    ['sama dengan yang lama', { current: PASSWORD, next: PASSWORD }, 'next'],
    ['memuat nama himpunan', { current: PASSWORD, next: 'himatif uninus 2026' }, 'next'],
  ])('menolak kata sandi baru: %s', async (_, values, field) => {
    await enter()
    const result = await changePassword(idle, form(values))
    expect(result).toMatchObject({ status: 'error', fields: { [field]: expect.any(String) } })
    open()
    expect(await enter()).toMatchObject({ status: 'ok' })
  })

  it('PRN-06 kata sandi sementara wajib diganti sebelum memakai dashboard', async () => {
    await setPassword(account.id, PASSWORD, true)
    await enter()
    expect((await currentSession())?.setup).toBe('password')
    expect(await endOtherSessions(idle, form())).toMatchObject({
      message: 'Selesaikan dulu penyiapan akun Anda.',
    })
    await changePassword(idle, form({ current: PASSWORD, next: NEW_PASSWORD }))
    expect((await currentSession())?.setup).toBeNull()
  })

  it('memperlihatkan perangkat dan bisa mengeluarkannya satu per satu', async () => {
    const other = open(phone())
    await enter()
    open()
    await enter()
    const devices = await getDevices()
    expect(devices).toMatchObject([
      { name: 'Chrome di Windows', current: true },
      { name: 'Chrome di Android', current: false, ip: '198.51.100.9' },
    ])
    const [mine, theirs] = devices
    expect(await endSession(idle, form({ id: mine!.id }))).toMatchObject({ status: 'error' })
    expect(await endSession(idle, form({ id: theirs!.id }))).toMatchObject({
      message: 'Chrome di Android sudah dikeluarkan.',
    })
    expect(await getDevices()).toHaveLength(1)
    open(other)
    expect(await currentSession()).toBeNull()
  })

  it('tidak bisa mengeluarkan perangkat milik akun lain', async () => {
    const stranger = await addAccount('orang-lain@contoh.test', [])
    await signIn(idle, form({ email: stranger.email, password: PASSWORD }))
    const [theirs] = await db.select().from(sessions).where(eq(sessions.userId, stranger.id))
    open()
    await enter()
    expect(await endSession(idle, form({ id: theirs!.id }))).toMatchObject({ status: 'error' })
    expect(await endOtherSessions(idle, form())).toMatchObject({ status: 'error' })
    expect(await db.$count(sessions, eq(sessions.userId, stranger.id))).toBe(1)
  })

  it('MSK-09 salah kata sandi lima kali di dalam dashboard juga dijeda', async () => {
    await enter()
    const attempt = () => changePassword(idle, form({ current: 'salah terus', next: NEW_PASSWORD }))
    for (let i = 0; i < 5; i++) await attempt()
    expect(await attempt()).toMatchObject({
      message: 'Terlalu banyak percobaan. Coba lagi dalam 1 menit.',
    })
    const [failure] = await db.select().from(auditLog).orderBy(desc(auditLog.id)).limit(1)
    expect(failure).toMatchObject({ actorId: account.id, after: { langkah: expect.any(String) } })
  })

  it('mengingat kapan dan dari mana terakhir masuk', async () => {
    open(phone())
    await enter()
    open()
    await enter()
    expect(await getPreviousSignIn()).toMatchObject({ device: 'Chrome di Android' })
  })

  it('jejaknya tidak pernah memuat kata sandi', async () => {
    const log = JSON.stringify(await db.select().from(auditLog))
    expect(log).not.toMatch(/kuda baterai|sepatu biru|salah terus/)
    expect(await db.$count(users, eq(users.mustChangePassword, true))).toBe(0)
  })
})
