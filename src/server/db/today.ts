import { sql } from 'drizzle-orm'

/** Tanggal hari ini di Indonesia barat, di mana pun server berada (DAT-05). */
export const today = sql`(now() AT TIME ZONE 'Asia/Jakarta')::date`
