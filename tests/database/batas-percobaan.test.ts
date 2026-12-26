import { sql } from 'drizzle-orm'
import { beforeAll, beforeEach, expect, it } from 'vitest'
import { clearAttempts, describeWait, reserveAttempt, signInCounters } from '@/server/auth/attempts'
import { db } from '@/server/db'
import { loginAttempts } from '@/server/db/schema'
import { describeDatabase, resetDatabase } from './bantuan'

const email = 'ketua@contoh.test'
const campus = '203.0.113.7'

/** Percobaan dari perangkat yang belum pernah masuk. */
const attempt = (who = email, from = campus) => reserveAttempt(signInCounters(who, from, false))

async function attemptMany(times: number, ...rest: Parameters<typeof attempt>) {
  for (let i = 0; i < times; i++) await attempt(...rest)
}

/** Memundurkan semua waktu, supaya uji tidak perlu menunggu jedanya. */
const pass = (minutes: number) =>
  db.update(loginAttempts).set({
    blockedUntil: sql`blocked_until - ${minutes} * interval '1 minute'`,
    lastAt: sql`last_at - ${minutes} * interval '1 minute'`,
  })

describeDatabase('MSK-06 batas percobaan masuk', () => {
  beforeAll(resetDatabase)
  beforeEach(async () => {
    await db.delete(loginAttempts)
  })

  it('lima kali salah memberi jeda satu menit, lalu dua kali lipat sampai 15 menit', async () => {
    for (let i = 0; i < 5; i++) expect(await attempt()).toBe(0)
    const waits: number[] = []
    for (const minutes of [1, 2, 4, 8, 15, 15]) {
      waits.push(Math.round((await attempt()) / 60))
      await pass(minutes)
      expect(await attempt()).toBe(0)
    }
    expect(waits).toEqual([1, 2, 4, 8, 15, 15])
  })

  it('percobaan yang dikirim bersamaan tetap terhitung semua', async () => {
    const results = await Promise.all(Array.from({ length: 30 }, () => attempt()))
    expect(results.filter((wait) => wait === 0)).toHaveLength(5)
  })

  it('orang di Wi-Fi yang sama tidak bisa menahan perangkat Ketua', async () => {
    await attemptMany(10)
    await attemptMany(30, 'akun-lain@contoh.test')
    expect(await attempt()).toBeGreaterThan(0)
    expect(await reserveAttempt(signInCounters(email, campus, true))).toBe(0)
  })

  it('orang yang salah terus hanya menahan jaringannya sendiri', async () => {
    await attemptMany(10, email, '198.51.100.1')
    expect(await attempt(email, '198.51.100.1')).toBeGreaterThan(0)
    expect(await attempt()).toBe(0)
  })

  it('satu jaringan yang mencoba banyak akun, dan satu akun dari banyak jaringan, dijeda', async () => {
    for (let i = 0; i < 20; i++) await attempt(`akun${i}@contoh.test`)
    expect(await attempt('akun-baru@contoh.test')).toBeGreaterThan(0)
    for (let i = 0; i < 50; i++) await attempt(email, `198.51.100.${i}`)
    expect(await attempt(email, '192.0.2.200')).toBeGreaterThan(0)
  })

  it('berhasil masuk menghapus hitungannya, dan yang lebih lama dari sehari dilupakan', async () => {
    await attemptMany(5)
    await clearAttempts(signInCounters(email, campus, false))
    expect(await attempt()).toBe(0)
    await attemptMany(3)
    await pass(60 * 25)
    expect(await attempt()).toBe(0)
    const rows = await db.select({ failures: loginAttempts.failures }).from(loginAttempts)
    expect(rows.every((row) => row.failures === 1)).toBe(true)
  })

  it('email dan alamatnya tidak tersimpan sebagai tulisan biasa', async () => {
    await attempt()
    const rows = await db.select({ key: loginAttempts.key }).from(loginAttempts)
    expect(rows.map(({ key }) => key).join()).not.toMatch(/ketua|contoh|203/)
  })
})

it('menulis lama jeda', () => {
  expect([1, 59, 60, 61, 900].map(describeWait)).toEqual([
    '1 detik',
    '59 detik',
    '1 menit',
    '2 menit',
    '15 menit',
  ])
})
