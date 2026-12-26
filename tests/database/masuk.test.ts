import { desc, eq, sql } from 'drizzle-orm'
import { beforeAll, beforeEach, expect, it } from 'vitest'
import { signIn, signOut } from '@/features/auth/actions'
import { idle } from '@/server/action/state'
import { SESSION_COOKIE } from '@/server/auth/cookie-name'
import { currentSession } from '@/server/auth/session'
import { db } from '@/server/db'
import { auditLog, loginAttempts, rolePermissions, sessions, users } from '@/server/db/schema'
import { addAccount, asOwner, describeDatabase, PASSWORD, resetDatabase } from './bantuan'
import { Browser, form, open } from './peramban'

const WRONG = 'sepatu biru di atas genteng'
const refused = { status: 'error', message: 'Email atau kata sandi salah.' }

const enter = (email: string, password = PASSWORD) => signIn(idle, form({ email, password }))

const lastAudit = async () => {
  const [row] = await db.select().from(auditLog).orderBy(desc(auditLog.id)).limit(1)
  return row!
}

describeDatabase('MSK-03 masuk dan keluar', () => {
  let writer: Awaited<ReturnType<typeof addAccount>>

  beforeAll(async () => {
    await resetDatabase()
    writer = await addAccount('penulis@contoh.test', ['posts.view', 'posts.write'])
  })

  beforeEach(async () => {
    open()
    await db.delete(sessions)
    await db.delete(loginAttempts)
  })

  it('memberi sesi dengan cookie yang tidak bisa dibaca skrip', async () => {
    const browser = open()
    expect(await enter('  Penulis@Contoh.test ')).toMatchObject({ data: { step: 'done' } })
    expect(browser.jar.get(SESSION_COOKIE)?.options).toMatchObject({
      httpOnly: true,
      secure: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 12 * 60 * 60,
    })
    expect(await currentSession()).toMatchObject({
      user: { name: writer.name, email: writer.email },
      role: { isAdmin: false },
      permissions: new Set(['posts.view', 'posts.write']),
      setup: [],
    })
    expect(await lastAudit()).toMatchObject({
      action: 'account.sign-in',
      actorId: writer.id,
      ip: '203.0.113.7',
      device: 'Chrome di Windows',
    })
    expect(await db.$count(loginAttempts, sql`failures > 0`)).toBe(0)
  })

  it('MSK-05 pesan gagalnya selalu sama, dan isian tidak ikut tercatat', async () => {
    const closed = await addAccount('nonaktif@contoh.test', [])
    await db.update(users).set({ active: false }).where(eq(users.id, closed.id))
    const ended = await addAccount('selesai@contoh.test', [])
    await db.update(users).set({ endsOn: '2020-01-01' }).where(eq(users.id, ended.id))

    for (const [email, password] of [
      [writer.email, WRONG],
      ['tidak-ada@contoh.test', PASSWORD],
      [closed.email, PASSWORD],
      [ended.email, PASSWORD],
    ] as const) {
      const browser = open()
      expect(await enter(email, password)).toMatchObject(refused)
      expect(browser.jar.size).toBe(0)
    }
    const rows = await db
      .select()
      .from(auditLog)
      .where(eq(auditLog.action, 'account.sign-in-failed'))
    expect(rows).toHaveLength(4)
    expect(JSON.stringify(rows)).not.toMatch(/tidak-ada@|kuda|genteng/)
    expect(await db.$count(sessions)).toBe(0)
  })

  it('MSK-06 setelah lima kali salah, kata sandi yang benar pun harus menunggu', async () => {
    await enter(writer.email)
    const known = open()
    await enter(writer.email)

    open()
    for (let i = 0; i < 5; i++) expect(await enter(writer.email, WRONG)).toMatchObject(refused)
    expect(await enter(writer.email)).toMatchObject({
      message: 'Terlalu banyak percobaan. Coba lagi dalam 1 menit.',
    })
    // Perangkat yang pernah berhasil masuk tidak ikut tertahan, walau jaringannya sama.
    open(known)
    expect(await enter(writer.email)).toMatchObject({ status: 'ok' })
  })

  it('memberi keterangan di isian yang belum benar tanpa menghitungnya', async () => {
    expect(await enter('bukan email', '')).toMatchObject({
      fields: { email: 'Isi alamat email yang lengkap.', password: 'Isi kata sandi.' },
    })
    expect(await db.$count(loginAttempts)).toBe(0)
  })

  it('MSK-08 sesi berakhir setelah satu jam tanpa kegiatan', async () => {
    await enter(writer.email)
    await db.update(sessions).set({ lastSeenAt: sql`now() - interval '59 minutes'` })
    expect(await currentSession()).not.toBeNull()
    // Membuka halaman dihitung sebagai kegiatan.
    expect(await db.$count(sessions, sql`last_seen_at > now() - interval '5 seconds'`)).toBe(1)

    await db.update(sessions).set({ lastSeenAt: sql`now() - interval '61 minutes'` })
    expect(await currentSession()).toBeNull()
    expect(await db.$count(sessions)).toBe(0)
  })

  it('MSK-08 sesi paling lama 12 jam, juga saat terus dipakai', async () => {
    await enter(writer.email)
    const [session] = await db.select().from(sessions)
    expect(session!.expiresAt.getTime() - session!.createdAt.getTime()).toBeCloseTo(12 * 36e5, -4)
    await db.update(sessions).set({ expiresAt: sql`now() - interval '1 second'` })
    expect(await currentSession()).toBeNull()
  })

  it('PRN-07 perubahan hak dan akun nonaktif langsung berlaku', async () => {
    await enter(writer.email)
    await asOwner((client) =>
      client.query(`DELETE FROM role_permissions WHERE permission = 'write'`),
    )
    expect((await currentSession())?.permissions).toEqual(new Set(['posts.view']))
    expect(await db.$count(rolePermissions)).toBe(1)

    await db.update(users).set({ active: false }).where(eq(users.id, writer.id))
    expect(await currentSession()).toBeNull()
    await db.update(users).set({ active: true }).where(eq(users.id, writer.id))
    expect(await currentSession()).toBeNull()
  })

  it('cookie yang diubah satu huruf tidak diterima', async () => {
    const browser = open()
    await enter(writer.email)
    const cookie = browser.jar.get(SESSION_COOKIE)!
    cookie.value = cookie.value.replace(/^./, (letter) => (letter === 'a' ? 'b' : 'a'))
    expect(await currentSession()).toBeNull()
  })

  it('keluar mengakhiri sesi di server, bukan hanya menghapus cookie', async () => {
    const browser = open()
    await enter(writer.email)
    const stolen = new Browser()
    stolen.jar.set(SESSION_COOKIE, browser.jar.get(SESSION_COOKIE)!)
    // Setelah tersimpan, pengguna langsung diarahkan ke halaman login.
    await expect(signOut(idle, form())).rejects.toMatchObject({
      digest: expect.stringContaining('/asup;'),
    })
    expect(browser.jar.has(SESSION_COOKIE)).toBe(false)
    expect((await lastAudit()).action).toBe('account.sign-out')
    open(stolen)
    expect(await currentSession()).toBeNull()
  })
})
