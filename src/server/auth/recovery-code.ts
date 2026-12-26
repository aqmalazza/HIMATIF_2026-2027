import { randomGroups } from './random-text'

const HALF = 5

export const withDash = (code: string) => `${code.slice(0, HALF)}-${code.slice(HALF)}`

/** Sepuluh kode pemulihan sekali pakai, misalnya "k7mpx-w3qrd" (MSK-07). */
export const createRecoveryCodes = () => Array.from({ length: 10 }, () => randomGroups(2, HALF))
