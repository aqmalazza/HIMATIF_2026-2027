import { cookies } from 'next/headers'
import { afterCommit } from '../db'
import { fingerprint, matchesFingerprint } from './secret'

/** Hanya dikirim ke halaman login, jadi halaman lain tidak pernah menerimanya. */
const COOKIE = '__Secure-himatif.device'
const PATH = '/asup'
const HALF_YEAR = 180 * 24 * 60 * 60

const label = (email: string) => `device|${email}`

/** Perangkat yang pernah berhasil masuk ke akun ini (MSK-06). */
export async function isKnownDevice(email: string) {
  return matchesFingerprint((await cookies()).get(COOKIE)?.value, label(email))
}

export const rememberDevice = (email: string) =>
  afterCommit(async () => {
    const options = { path: PATH, maxAge: HALF_YEAR, secure: true, httpOnly: true } as const
    ;(await cookies()).set(COOKIE, fingerprint(label(email)), { ...options, sameSite: 'strict' })
  })
