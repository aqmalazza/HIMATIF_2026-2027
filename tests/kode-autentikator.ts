import { createHmac } from 'node:crypto'

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'

/**
 * Kode enam angka seperti yang tampil di aplikasi autentikator (RFC 6238). Dihitung sendiri, bukan
 * dengan pustaka login, supaya uji juga membuktikan kuncinya cocok dengan aplikasi biasa.
 */
export function authenticatorCode(key: string, time = Date.now()) {
  const bits = [...key].map((letter) => LETTERS.indexOf(letter).toString(2).padStart(5, '0'))
  const bytes = bits.join('').match(/.{8}/g) ?? []
  const counter = Buffer.alloc(8)
  counter.writeBigUInt64BE(BigInt(Math.floor(time / 30_000)))
  const hash = createHmac('sha1', Buffer.from(bytes.map((byte) => Number.parseInt(byte, 2))))
    .update(counter)
    .digest()
  const code = (hash.readUInt32BE(hash.at(-1)! & 15) & 0x7fffffff) % 1_000_000
  return String(code).padStart(6, '0')
}
