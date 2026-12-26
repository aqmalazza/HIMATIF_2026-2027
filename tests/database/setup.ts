import { Client } from 'pg'
import type { TestProject } from 'vitest/node'

declare module 'vitest' {
  interface ProvidedContext {
    databaseReady: boolean
  }
}

/** Memeriksa database uji satu kali. Di komputer sendiri boleh mati, di GitHub harus menyala. */
export default async function setup(project: TestProject) {
  const client = new Client({
    connectionString: project.config.env.DATABASE_OWNER_URL,
    connectionTimeoutMillis: 3_000,
  })
  const ready = await client.connect().then(
    () => true,
    () => false,
  )
  if (ready) await client.end()
  else if (process.env.CI) throw new Error('Database uji tidak bisa dihubungi.')
  else console.warn('Database uji mati, jadi ujinya dilewati. Nyalakan dengan: npm run db:start')
  project.provide('databaseReady', ready)
}
