import { and, eq } from 'drizzle-orm'
import { writeAudit } from '../audit'
import { db } from '../db'
import { accounts } from '../db/schema'
import type { Origin } from '../request/origin'
import { clearAttempts, confirmCounters, pauseMessage, reserveAttempt } from './attempts'
import { verifyPassword } from './password'
import type { CurrentSession } from './session'

/**
 * Meminta kata sandi sekali lagi sebelum tindakan berisiko (MSK-09). Mengembalikan alasan
 * penolakannya, atau null jika benar.
 */
export async function confirmPassword(
  { user, role }: CurrentSession,
  password: string,
  origin: Origin,
) {
  const counters = confirmCounters(user.id)
  const wait = await reserveAttempt(counters)
  if (wait) return pauseMessage(wait)

  const [account] = await db
    .select({ password: accounts.password })
    .from(accounts)
    .where(and(eq(accounts.userId, user.id), eq(accounts.providerId, 'credential')))
  if (account?.password && (await verifyPassword(password, account.password))) {
    await clearAttempts(counters)
    return null
  }
  await writeAudit({ id: user.id, name: user.name, role: role.name }, origin, {
    action: 'account.sign-in-failed',
    entity: 'account',
    entityId: user.id,
    entityName: user.name,
    after: { langkah: 'konfirmasi kata sandi' },
  })
  return 'Kata sandi ini salah.'
}
