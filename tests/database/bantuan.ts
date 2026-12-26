import { Client } from 'pg'
import { describe, inject } from 'vitest'
import { createAccount } from '@/server/auth/account'
import { ADMIN_ROLE_ID } from '@/server/auth/permissions'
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

export const PASSWORD = 'kuda baterai jepitan benar'

/** Akun contoh. Tanpa `permissions`, akunnya memegang peran Admin. */
export async function addAccount(email: string, permissions?: string[]) {
  const name = `[CONTOH] ${email.split('@')[0]}`
  const roleId = permissions ? await addRole(email, permissions) : ADMIN_ROLE_ID
  return { id: await createAccount({ name, email, password: PASSWORD, roleId }), name, email }
}

/** Situs belum bisa menambah peran sampai Tahap 2, jadi peran contoh dibuat pemilik tabel. */
const addRole = (name: string, permissions: string[]) =>
  asOwner(async (client) => {
    const { rows } = await client.query<{ id: string }>(
      'INSERT INTO roles (name) VALUES ($1) RETURNING id',
      [`Peran ${name}`],
    )
    const { id } = rows[0]!
    for (const permission of permissions) {
      await client.query('INSERT INTO role_permissions VALUES ($1, $2, $3)', [
        id,
        ...permission.split('.'),
      ])
    }
    return id
  })
