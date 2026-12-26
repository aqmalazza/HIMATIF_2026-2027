import { and, eq, gt, sql } from 'drizzle-orm'
import { cookies } from 'next/headers'
import { db, inTransaction } from '../db'
import { twoFactors, users, verifications } from '../db/schema'
import type { Origin } from '../request/origin'
import { callAuth, refusalOf } from './call'
import { CHALLENGE_COOKIE } from './cookie-name'
import { withDash } from './recovery-code'
import { fingerprint } from './secret'
import { findAccount, finish, recordFailure, type SignInResult } from './sign-in'

const refusals: Record<string, SignInResult> = {
  INVALID_CODE: {
    step: 'refused',
    message: 'Kode ini salah. Pakai kode terbaru, dan pastikan jam di HP Anda otomatis.',
  },
  INVALID_BACKUP_CODE: {
    step: 'refused',
    message: 'Kode pemulihan ini salah atau sudah pernah dipakai.',
  },
  ACCOUNT_TEMPORARILY_LOCKED: {
    step: 'restart',
    message: 'Kodenya terlalu sering salah. Coba masuk lagi 15 menit lagi.',
  },
}
const restart: SignInResult = {
  step: 'restart',
  message: 'Waktu untuk memasukkan kode sudah habis. Masukkan email dan kata sandi lagi.',
}

class UsedCode extends Error {}

/** Langkah kedua: kode dari aplikasi autentikator, atau kode pemulihan (MSK-07). */
export async function signInWithCode(
  kind: 'app' | 'recovery',
  code: string,
  origin: Origin,
): Promise<SignInResult> {
  const account = await challengedAccount()
  if (!account) return restart
  try {
    return await inTransaction(async () => {
      try {
        await callAuth((api, headers) => {
          const options = { headers, returnHeaders: true } as const
          return kind === 'app'
            ? api.verifyTOTP({ body: { code }, ...options })
            : api.verifyBackupCode({ body: { code: withDash(code) }, ...options })
        })
      } catch (error) {
        // Tidak dilempar ulang: pembatalan transaksi akan ikut menghapus hitungan salah kodenya.
        const reason = refusalOf(error)
        await recordFailure(origin, account.id, account.name, 'kode dua langkah')
        return refusals[reason] ?? restart
      }
      if (kind === 'recovery') return finish(account, origin, 'account.recovery-code-use')
      await spendCode(account.id, code)
      return finish(account, origin)
    })
  } catch (error) {
    if (!(error instanceof UsedCode)) throw error
    return { step: 'refused', message: 'Kode ini baru saja dipakai. Tunggu kode berikutnya.' }
  }
}

/** Akun yang kata sandinya sudah benar dan tinggal menunggu kode, atau null. */
export async function challengedAccount() {
  const cookie = (await cookies()).get(CHALLENGE_COOKIE)?.value
  if (!cookie) return null
  // Isinya "tanda.tanda tangan". Tanda tangannya diperiksa pustaka login saat kodenya dikirim.
  const identifier = cookie.slice(0, cookie.lastIndexOf('.'))
  const [found] = await db
    .select({ userId: verifications.value })
    .from(verifications)
    .where(and(eq(verifications.identifier, identifier), gt(verifications.expiresAt, sql`now()`)))
  return found ? ((await findAccount(eq(users.id, found.userId))) ?? null) : null
}

/** Satu kode hanya berlaku sekali, juga selama kodenya masih tampil di HP. */
export async function spendCode(userId: string, code: string) {
  const lastCode = fingerprint(`code|${userId}|${code}`)
  const { rowCount } = await db
    .update(twoFactors)
    .set({ lastCode })
    .where(
      and(eq(twoFactors.userId, userId), sql`${twoFactors.lastCode} IS DISTINCT FROM ${lastCode}`),
    )
  if (!rowCount) throw new UsedCode()
}
