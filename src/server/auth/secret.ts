import { createHmac, timingSafeEqual } from 'node:crypto'

/** Kunci rahasia situs. Mengunci cookie sesi, kode dua langkah, dan hitungan salah masuk (AMN-16). */
export function authSecret() {
  const secret = process.env.AUTH_SECRET ?? ''
  if (secret.length < 32) throw new Error('AUTH_SECRET belum diisi, atau kurang dari 32 karakter.')
  return secret
}

/** Sidik sebuah teks. Tanpa kuncinya, teks aslinya tidak bisa ditebak ulang. */
export const fingerprint = (text: string) =>
  createHmac('sha256', authSecret()).update(text).digest('base64url')

export function matchesFingerprint(value: string | undefined, text: string) {
  const [actual, expected] = [Buffer.from(value ?? ''), Buffer.from(fingerprint(text))]
  return actual.length === expected.length && timingSafeEqual(actual, expected)
}
