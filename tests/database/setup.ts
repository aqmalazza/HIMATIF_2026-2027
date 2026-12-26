import { Client } from 'pg'
import type { TestProject } from 'vitest/node'

declare module 'vitest' {
  interface ProvidedContext {
    databaseReady: boolean
  }
}

/** Memeriksa database uji satu kali. Di komputer sendiri boleh mati, di GitHub harus menyala. */
export default async function setup(project: TestProject) {
  const ready = await isReachable(project.config.env.DATABASE_OWNER_URL)
  if (!ready) {
    if (process.env.CI) throw new Error('Database uji tidak bisa dihubungi.')
    console.warn('Database uji mati, jadi ujinya dilewati. Nyalakan dengan: npm run db:start')
  }
  project.provide('databaseReady', ready)
}

async function isReachable(connectionString: string | undefined) {
  // Tanpa alamat, pg menyambung ke PostgreSQL bawaan komputer, yang bukan milik proyek ini.
  if (!connectionString) return false
  const client = new Client({ connectionString, connectionTimeoutMillis: 3_000 })
  try {
    await client.connect()
    await client.end()
    return true
  } catch {
    return false
  }
}
