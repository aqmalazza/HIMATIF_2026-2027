import { eq, lt, sql, type SQL } from 'drizzle-orm'
import { writeAudit, type Actor } from '../audit'
import type { AuditAction } from '../audit/actions'
import { maskEmail } from '../audit/redact'
import { db, inTransaction } from '../db'
import { roles, sessions, users } from '../db/schema'
import { networkOf, type Origin } from '../request/origin'
import { clearAttempts, pauseMessage, reserveAttempt, signInCounters } from './attempts'
import { callAuth, refusalOf } from './call'
import { isKnownDevice, rememberDevice } from './known-device'

export type SignInResult =
  | { step: 'done' }
  /** Kata sandinya benar, tinggal kode dua langkah. */
  | { step: 'code' }
  | { step: 'refused'; message: string }
  /** Kodenya tidak bisa dipakai lagi, jadi mulai dari kata sandi. */
  | { step: 'restart'; message: string }

type Account = { id: string; name: string; email: string; role: string }

const visitor: Actor = { id: null, name: 'Pengunjung', role: 'Belum masuk' }
const accountFields = { id: users.id, name: users.name, email: users.email, role: roles.name }

/** Langkah pertama: email dan kata sandi (MSK-03). */
export async function signInWithPassword(
  email: string,
  password: string,
  origin: Origin,
): Promise<SignInResult> {
  const wait = await reserveAttempt(await countersFor(email, origin))
  if (wait) return { step: 'refused', message: pauseMessage(wait) }

  return inTransaction(async () => {
    const account = await findAccount(eq(users.email, email))
    try {
      const answer = await callAuth((api, headers) =>
        api.signInEmail({ body: { email, password }, headers, returnHeaders: true }),
      )
      if ('twoFactorRedirect' in answer) return { step: 'code' }
      return await finish(account!, origin)
    } catch (error) {
      refusalOf(error)
      await recordFailure(origin, account?.id, account?.name ?? maskEmail(email), 'kata sandi')
      // MSK-05: sama untuk email yang tidak terdaftar, kata sandi salah, dan akun nonaktif.
      return { step: 'refused', message: 'Email atau kata sandi salah.' }
    }
  })
}

const countersFor = async (email: string, { ip }: Origin) =>
  signInCounters(email, networkOf(ip), await isKnownDevice(email))

export async function findAccount(where: SQL): Promise<Account | undefined> {
  const [found] = await db
    .select(accountFields)
    .from(users)
    .innerJoin(roles, eq(roles.id, users.roleId))
    .where(where)
  return found
}

/**
 * Mencatat keberhasilan, menghapus hitungan salahnya, dan mengingat perangkatnya. Sesi yang habis dan
 * jejak audit yang sudah dua tahun ikut dibersihkan di sini, jadi tidak perlu jadwal di server (AUD-08).
 */
export async function finish(
  { id, name, email, role }: Account,
  origin: Origin,
  action: AuditAction = 'account.sign-in',
): Promise<SignInResult> {
  await writeAudit({ id, name, role }, origin, {
    action,
    entity: 'account',
    entityId: id,
    entityName: name,
  })
  await clearAttempts(await countersFor(email, origin))
  await rememberDevice(email)
  await db.delete(sessions).where(lt(sessions.expiresAt, sql`now()`))
  await db.execute(sql`SELECT purge_audit_log()`)
  return { step: 'done' }
}

export const recordFailure = (origin: Origin, id: string | undefined, name: string, step: string) =>
  writeAudit(visitor, origin, {
    action: 'account.sign-in-failed',
    entity: 'account',
    entityId: id,
    entityName: name,
    after: { step },
  })
