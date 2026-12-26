import { and, eq } from 'drizzle-orm'
import { writeAudit } from '../audit/index.ts'
import { db, inTransaction } from '../db/index.ts'
import { users } from '../db/schema/index.ts'
import { createAccount, resetAccess } from './account.ts'
import { ADMIN_ROLE_ID } from './permissions.ts'

// Dipakai scripts/akun.mts, yang dijalankan manusia di server (MSK-11).
const operator = { id: null, name: 'Pengelola server', role: 'Perintah di server' }
const origin = { ip: null, device: null }

export type AdminAccount = { id: string; name: string; email: string }

/** Akun Admin yang aktif. Paling banyak ada satu (PRN-02). */
export async function activeAdmin(): Promise<AdminAccount | undefined> {
  const [admin] = await db
    .select({ id: users.id, name: users.name, email: users.email })
    .from(users)
    .where(and(eq(users.roleId, ADMIN_ROLE_ID), eq(users.active, true)))
  return admin
}

type NewAdmin = { name: string; email: string; password: string; mustChangePassword: boolean }

export const createAdmin = (values: NewAdmin) =>
  inTransaction(async () => {
    const { name, email } = values
    const entityId = await createAccount({ ...values, roleId: ADMIN_ROLE_ID })
    await writeAudit(operator, origin, {
      action: 'account.create',
      entity: 'account',
      entityId,
      entityName: name,
      after: { name, email, role: 'Admin' },
    })
  })

/** Mengganti kata sandi, mencabut kode dua langkah, dan mengeluarkan semua perangkat. */
export const recoverAdmin = (
  { id, name }: AdminAccount,
  password: string,
  mustChangePassword: boolean,
) =>
  inTransaction(async () => {
    await resetAccess(id, { password, mustChangePassword, removeTwoFactor: true })
    await writeAudit(operator, origin, {
      action: 'account.recover',
      entity: 'account',
      entityId: id,
      entityName: name,
    })
  })
