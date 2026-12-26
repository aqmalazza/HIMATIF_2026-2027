import { AsyncLocalStorage } from 'node:async_hooks'
import { drizzle, type NodePgQueryResultHKT } from 'drizzle-orm/node-postgres'
import type { PgDatabase } from 'drizzle-orm/pg-core'
import { Pool } from 'pg'
import * as schema from './schema'

type Database = PgDatabase<NodePgQueryResultHKT, typeof schema>

const current = new AsyncLocalStorage<Database>()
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
  return drizzle(pool, { schema })
}

/**
 * Database untuk situs. Baru tersambung saat pertama dipakai, jadi landing page tidak bergantung
 * padanya. Di dalam `inTransaction`, semua perintah otomatis ikut transaksi itu, termasuk perintah
 * dari pustaka login.
 */
export const db = new Proxy({} as Database, {
  get(_, name) {
    const target = current.getStore() ?? (shared.himatifDatabase ??= connect())
    const value: unknown = Reflect.get(target, name)
    return typeof value === 'function' ? value.bind(target) : value
  },
})

/** Semua perubahan di dalam `run` berhasil bersama atau batal bersama (AUD-03). */
export function inTransaction<T>(run: () => Promise<T>): Promise<T> {
  if (current.getStore()) return run()
  return db.transaction((transaction) => current.run(transaction, run))
}
