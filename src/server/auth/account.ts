import { and, eq } from 'drizzle-orm'
import { db } from '../db/index.ts'
import { accounts, users } from '../db/schema/index.ts'
import { hashPassword } from './password.ts'

type NewAccount = {
  name: string
  email: string
  password: string
  roleId: string
  mustChangePassword?: boolean
}

/** Akun baru dengan kata sandi. Tidak ada pendaftaran umum (MSK-03). */
export async function createAccount({ password, ...values }: NewAccount) {
  const [user] = await db.insert(users).values(values).returning({ id: users.id })
  const { id } = user!
  await db.insert(accounts).values({
    userId: id,
    accountId: id,
    providerId: 'credential',
    password: await hashPassword(password),
  })
  return id
}

export async function setPassword(userId: string, password: string, mustChange = false) {
  await db
    .update(accounts)
    .set({ password: await hashPassword(password) })
    .where(and(eq(accounts.userId, userId), eq(accounts.providerId, 'credential')))
  await db.update(users).set({ mustChangePassword: mustChange }).where(eq(users.id, userId))
}
