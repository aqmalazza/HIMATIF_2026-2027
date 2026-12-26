import { and, desc, eq, gt, inArray, sql } from 'drizzle-orm'
import { auth } from '@/server/auth/library'
import { requireSession } from '@/server/auth/session'
import { db } from '@/server/db'
import { auditLog, sessions } from '@/server/db/schema'
import { describeDevice } from '@/server/request/origin'

/** Perangkat yang masih masuk ke akun ini, yang sedang dipakai di urutan pertama (MSK-10). */
export async function getDevices() {
  const { id, user } = await requireSession()
  const rows = await db
    .select({
      id: sessions.id,
      userAgent: sessions.userAgent,
      ip: sessions.ipAddress,
      signedInAt: sessions.createdAt,
      lastSeenAt: sessions.lastSeenAt,
    })
    .from(sessions)
    .where(
      and(
        eq(sessions.userId, user.id),
        gt(sessions.expiresAt, sql`now()`),
        gt(sessions.lastSeenAt, sql`now() - interval '1 hour'`),
      ),
    )
    .orderBy(desc(sql`${sessions.id} = ${id}`), desc(sessions.lastSeenAt))
  return rows.map(({ userAgent, ip, ...row }) => ({
    ...row,
    name: describeDevice(userAgent) ?? 'Perangkat tidak dikenal',
    ip: ip || null,
    current: row.id === id,
  }))
}

/** Banyaknya kode pemulihan yang belum terpakai, atau null jika kode dua langkahnya mati. */
export async function countRecoveryCodes() {
  const { user } = await requireSession()
  if (!user.twoFactorEnabled) return null
  const { backupCodes } = await auth().api.viewBackupCodes({ body: { userId: user.id } })
  return backupCodes.length
}

/** Banyaknya orang salah memasukkan kata sandi atau kode akun ini dalam tujuh hari terakhir. */
export async function countFailedSignIns() {
  const { user } = await requireSession()
  return db.$count(
    auditLog,
    and(
      eq(auditLog.action, 'account.sign-in-failed'),
      eq(auditLog.entity, 'account'),
      eq(auditLog.entityId, user.id),
      gt(auditLog.at, sql`now() - interval '7 days'`),
    ),
  )
}

/** Kapan dan dari mana akun ini terakhir masuk, sebelum yang sekarang. */
export async function getPreviousSignIn() {
  const { user } = await requireSession()
  const [previous] = await db
    .select({ at: auditLog.at, device: auditLog.device })
    .from(auditLog)
    .where(
      and(
        eq(auditLog.actorId, user.id),
        inArray(auditLog.action, ['account.sign-in', 'account.recovery-code-use']),
      ),
    )
    .orderBy(desc(auditLog.at))
    .limit(1)
    .offset(1)
  return previous ?? null
}
