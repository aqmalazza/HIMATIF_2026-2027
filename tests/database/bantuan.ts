import { Client } from 'pg'
import { describe, inject } from 'vitest'
import { migrate } from '@/server/db/migrate'

/** Kumpulan uji yang butuh PostgreSQL sungguhan (UJI-02). */
export const describeDatabase = describe.skipIf(!inject('databaseReady'))

/** Menjalankan perintah sebagai pemilik tabel. */
export async function asOwner<T>(run: (client: Client) => Promise<T>) {
  const client = new Client({ connectionString: process.env.DATABASE_OWNER_URL })
  await client.connect()
  try {
    return await run(client)
  } finally {
    await client.end()
  }
}

/** Database kosong dengan susunan tabel terbaru. */
export const resetDatabase = () =>
  asOwner(async (client) => {
    const { rows } = await client.query<{ name: string }>('SELECT current_database() AS name')
    if (!/^himatif_(unit|e2e)$/.test(rows[0]?.name ?? '')) {
      throw new Error('Hanya database uji yang boleh dikosongkan.')
    }
    await client.query('DROP SCHEMA public CASCADE')
    await client.query('CREATE SCHEMA public')
    await client.query('GRANT USAGE ON SCHEMA public TO himatif_app')
    await migrate(client)
  })
