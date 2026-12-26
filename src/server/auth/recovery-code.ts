import { randomInt } from 'node:crypto'

/** Tanpa i, l, o, 0, dan 1, supaya kode yang ditulis tangan tidak salah dibaca. */
const LETTERS = 'abcdefghjkmnpqrstuvwxyz23456789'
const LENGTH = 10

export const withDash = (code: string) => `${code.slice(0, LENGTH / 2)}-${code.slice(LENGTH / 2)}`

/** Sepuluh kode pemulihan sekali pakai, misalnya "k7mpx-w3qrd" (MSK-07). */
export const createRecoveryCodes = () =>
  Array.from({ length: 10 }, () =>
    withDash(Array.from({ length: LENGTH }, () => LETTERS[randomInt(LETTERS.length)]).join('')),
  )
