import { randomInt } from 'node:crypto'

/** Tanpa i, l, o, 0, dan 1, supaya yang ditulis tangan atau dibacakan tidak salah dibaca. */
const LETTERS = 'abcdefghjkmnpqrstuvwxyz23456789'

/** Kelompok huruf acak yang dipisah tanda hubung, misalnya "k7mpx-w3qrd". */
export const randomGroups = (groups: number, length: number) =>
  Array.from({ length: groups }, () =>
    Array.from({ length }, () => LETTERS[randomInt(LETTERS.length)]).join(''),
  ).join('-')
