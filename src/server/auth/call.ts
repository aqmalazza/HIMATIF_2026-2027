import { isAPIError } from 'better-auth/api'
import { parseSetCookieHeader, toCookieOptions } from 'better-auth/cookies'
import { cookies, headers } from 'next/headers'
import { afterCommit } from '../db'
import { auth } from './library'

type Api = ReturnType<typeof auth>['api']

/**
 * Memanggil satu fungsi pustaka login atas nama pengirim permintaan. Cookie balasannya baru dipasang
 * setelah semua perubahan tersimpan, jadi tidak pernah ada cookie untuk sesi yang batal dibuat.
 */
export async function callAuth<T>(
  run: (api: Api, headers: Headers) => Promise<{ headers: Headers; response: T }>,
) {
  const answer = await run(auth().api, await headers())
  await afterCommit(() => keepCookies(answer.headers))
  return answer.response
}

async function keepCookies(answer: Headers) {
  const jar = await cookies()
  for (const [name, cookie] of parseSetCookieHeader(answer.get('set-cookie') ?? '')) {
    jar.set(name, cookie.value, toCookieOptions(cookie))
  }
}

/** Alasan pustaka login menolak, misalnya "INVALID_CODE". Galat lain diteruskan. */
export function refusalOf(error: unknown) {
  if (!isAPIError(error) || error.statusCode >= 500) throw error
  return error.body?.code ?? ''
}
