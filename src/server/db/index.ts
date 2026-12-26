import { AsyncLocalStorage } from 'node:async_hooks'
import { inspect } from 'node:util'
import { DrizzleQueryError } from 'drizzle-orm'
import { drizzle, type NodePgQueryResultHKT } from 'drizzle-orm/node-postgres'
import type { PgDatabase } from 'drizzle-orm/pg-core'
import { Pool } from 'pg'
import { describeError } from '../log.ts'
import * as schema from './schema/index.ts'

type Database = PgDatabase<NodePgQueryResultHKT, typeof schema>

type Running = { transaction: Database; afterCommit: (() => Promise<void>)[] }

const current = new AsyncLocalStorage<Running>()
// Disimpan di globalThis supaya `next dev` tidak menambah sambungan setiap kali kode berubah.
const shared = globalThis as { himatifDatabase?: Database }

function connect(): Database {
  const connectionString = process.env.DATABASE_URL
  if (!connectionString) throw new Error('DATABASE_URL belum diisi.')
  const pool = new Pool({
    connectionString,
    max: 10,
    connectionTimeoutMillis: 5_000,
    statement_timeout: 15_000,
    idle_in_transaction_session_timeout: 30_000,
  })
  // Tanpa ini, sambungan yang putus saat menganggur mematikan seluruh situs.
  pool.on('error', (error) => console.error('Sambungan database terputus:', error.message))
  // Next.js mencetak galat halaman apa adanya, jadi galatnya sendiri yang menyembunyikan nilainya.
  Object.assign(DrizzleQueryError.prototype, {
    [inspect.custom]() {
      return describeError(this)
    },
  })
  return drizzle(pool, { schema })
}

/**
 * Database untuk situs. Baru tersambung saat pertama dipakai, jadi landing page tidak bergantung
 * padanya. Di dalam `inTransaction`, semua perintah otomatis ikut transaksi itu, termasuk perintah
 * dari pustaka login.
 */
export const db = new Proxy({} as Database, {
  get(_, name) {
    const target = current.getStore()?.transaction ?? (shared.himatifDatabase ??= connect())
    const value: unknown = Reflect.get(target, name)
    return typeof value === 'function' ? value.bind(target) : value
  },
})

/** Semua perubahan di dalam `run` berhasil bersama atau batal bersama (AUD-03). */
export async function inTransaction<T>(run: () => Promise<T>): Promise<T> {
  if (current.getStore()) return run()
  const callbacks: Running['afterCommit'] = []
  const result = await db.transaction((transaction) =>
    current.run({ transaction, afterCommit: callbacks }, run),
  )
  for (const callback of callbacks) await callback()
  return result
}

/** Menunda `run` sampai perubahannya benar-benar tersimpan, misalnya memasang cookie. */
export async function afterCommit(run: () => Promise<void>) {
  const running = current.getStore()
  if (running) running.afterCommit.push(run)
  else await run()
}
