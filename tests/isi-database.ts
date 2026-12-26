import { Client } from 'pg'
import { createAccount } from '@/server/auth/account'
import { ADMIN_ROLE_ID } from '@/server/auth/permissions'
import { db } from '@/server/db'
import { migrate } from '@/server/db/migrate'
import { rolePermissions, roles } from '@/server/db/schema'

// Dipakai uji database (Vitest) dan uji dashboard di peramban (Playwright).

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

type Options = { mustChangePassword?: boolean }

/** Akun contoh. Tanpa `permissions`, akunnya memegang peran Admin. */
export async function addAccount(email: string, permissions?: string[], options?: Options) {
  const name = `[CONTOH] ${email.split('@')[0]}`
  const roleId = permissions ? await addRole(`Peran ${email}`, permissions) : ADMIN_ROLE_ID
  const id = await createAccount({ name, email, password: PASSWORD, roleId, ...options })
  return { id, name, email, roleId }
}

/** Peran contoh dengan hak tertentu. */
export async function addRole(name: string, permissions: string[]) {
  const [role] = await db.insert(roles).values({ name }).returning({ id: roles.id })
  const roleId = role!.id
  for (const name of permissions) {
    const [feature, permission] = name.split('.') as [string, string]
    await db.insert(rolePermissions).values({ roleId, feature, permission })
  }
  return roleId
}
