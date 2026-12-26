import { eq, inArray, lt, sql } from 'drizzle-orm'
import { db, inTransaction } from '../db'
import { loginAttempts } from '../db/schema'
import { fingerprint } from './secret'

/** Satu hitungan salah masuk. Yang `shared` dipakai banyak orang, jadi tidak pernah dinolkan. */
export type Counter = { name: string; limit: number; shared?: true }

/**
 * Hitungan untuk satu percobaan masuk (MSK-06). Batas per jaringan lebih longgar, karena satu kampus
 * bisa memakai satu alamat bersama. Batas per akun menahan tebakan yang disebar ke banyak jaringan.
 *
 * Perangkat yang pernah berhasil masuk punya hitungan sendiri. Jadi orang yang sengaja salah terus,
 * juga dari Wi-Fi yang sama, tidak bisa membuat Ketua ikut tertahan.
 */
export const signInCounters = (email: string, network: string, knownDevice: boolean): Counter[] =>
  knownDevice
    ? [{ name: `device|${email}|${network}`, limit: 5 }]
    : [
        { name: `pair|${email}|${network}`, limit: 5 },
        { name: `network|${network}`, limit: 20, shared: true },
        { name: `account|${email}`, limit: 50 },
      ]

/** Hitungan untuk kata sandi yang diminta sekali lagi di dalam dashboard (MSK-09). */
export const confirmCounters = (userId: string): Counter[] => [
  { name: `confirm|${userId}`, limit: 5 },
]

const keysOf = (counters: Counter[]) => counters.map(({ name }) => fingerprint(name))

class Paused extends Error {}

/**
 * Mencatat satu percobaan sebelum kata sandinya diperiksa, supaya ratusan percobaan yang dikirim
 * bersamaan tetap terhitung semua. Mengembalikan lama jeda dalam detik, atau 0 jika boleh mencoba.
 * Harus dipanggil di luar transaksi lain, supaya hitungannya tetap tersimpan saat percobaannya gagal.
 */
export async function reserveAttempt(counters: Counter[]) {
  try {
    await inTransaction(async () => {
      for (const counter of counters) await count(counter)
    })
    return 0
  } catch (error) {
    if (!(error instanceof Paused)) throw error
  }
  const [row] = await db
    .select({
      wait: sql<number>`ceil(extract(epoch FROM max(${loginAttempts.blockedUntil}) - now()))::int`,
    })
    .from(loginAttempts)
    .where(inArray(loginAttempts.key, keysOf(counters)))
  return Math.max(row?.wait ?? 0, 1)
}

async function count({ name, limit }: Counter) {
  const failures = sql`CASE WHEN ${loginAttempts.lastAt} < now() - interval '1 day' THEN 1
    ELSE ${loginAttempts.failures} + 1 END`
  const over = sql`(${failures}) - ${limit}::int`
  const counted = await db
    .insert(loginAttempts)
    .values({ key: fingerprint(name), failures: 1 })
    .onConflictDoUpdate({
      target: loginAttempts.key,
      set: {
        failures,
        lastAt: sql`now()`,
        // Jedanya 1, 2, 4, 8, lalu paling lama 15 menit.
        blockedUntil: sql`CASE WHEN ${over} >= 0
          THEN now() + least(15, power(2, least(${over}, 4))) * interval '1 minute' END`,
      },
      setWhere: sql`${loginAttempts.blockedUntil} IS NULL OR ${loginAttempts.blockedUntil} <= now()`,
    })
    .returning({ failures: loginAttempts.failures })
  if (counted.length === 0) throw new Paused()
}

/** Setelah berhasil, hitungannya kembali nol. Hitungan bersama hanya berkurang satu. */
export async function clearAttempts(counters: Counter[]) {
  const own = keysOf(counters.filter(({ shared }) => !shared))
  await db.delete(loginAttempts).where(inArray(loginAttempts.key, own))
  for (const key of keysOf(counters.filter(({ shared }) => shared))) {
    await db
      .update(loginAttempts)
      .set({ failures: sql`greatest(${loginAttempts.failures} - 1, 0)`, blockedUntil: null })
      .where(eq(loginAttempts.key, key))
  }
  await db.delete(loginAttempts).where(lt(loginAttempts.lastAt, sql`now() - interval '1 day'`))
}

/** Tulisan lama jeda, misalnya "2 menit". */
export function describeWait(seconds: number) {
  return seconds < 60 ? `${seconds} detik` : `${Math.ceil(seconds / 60)} menit`
}

export const pauseMessage = (seconds: number) =>
  `Terlalu banyak percobaan. Coba lagi dalam ${describeWait(seconds)}.`
