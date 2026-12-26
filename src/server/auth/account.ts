import { and, eq } from 'drizzle-orm'
import { db } from '../db/index.ts'
import { accounts, sessions, twoFactors, users } from '../db/schema/index.ts'
import { hashPassword } from './password.ts'

/** Kata sandi yang dibuat orang lain wajib diganti, dan bisa diberi batas waktu (PRN-06). */
type Handover = { mustChangePassword?: boolean; temporaryUntil?: Date | null }

type NewAccount = Handover & {
  name: string
  email: string
  password: string
  roleId: string
  /** Hari terakhir akunnya bisa dipakai, misalnya "2027-06-30". */
  endsOn?: string | null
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

type NewPassword = Handover & {
  password: string
  /** Mencabut kode dua langkahnya, untuk orang yang HP-nya hilang. */
  removeTwoFactor?: boolean
}

/** Mengganti kata sandi akun orang lain, lalu mengeluarkan semua perangkatnya. */
export async function resetAccess(userId: string, { password, ...options }: NewPassword) {
  const { mustChangePassword = false, temporaryUntil = null, removeTwoFactor } = options
  await db
    .update(accounts)
    .set({ password: await hashPassword(password) })
    .where(and(eq(accounts.userId, userId), eq(accounts.providerId, 'credential')))
  await db
    .update(users)
    .set({
      mustChangePassword,
      temporaryUntil,
      ...(removeTwoFactor && { twoFactorEnabled: false }),
    })
    .where(eq(users.id, userId))
  if (removeTwoFactor) await db.delete(twoFactors).where(eq(twoFactors.userId, userId))
  await db.delete(sessions).where(eq(sessions.userId, userId))
}
