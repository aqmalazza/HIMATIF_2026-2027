import { sql } from 'drizzle-orm'
import { users } from '../db/schema'

// Dipakai di kueri yang membaca `users`. Tanggalnya dihitung dengan jam di Indonesia barat.

/** Masa tugasnya sudah lewat. Pada tanggal berakhirnya sendiri, akunnya masih bisa dipakai. */
export const isEnded = sql<boolean>`coalesce(
  ${users}.ends_on < (now() AT TIME ZONE 'Asia/Jakarta')::date, false)`

/** Kata sandi sementaranya tidak pernah diganti sampai batas waktunya (PRN-06). */
export const isExpired = sql<boolean>`coalesce(${users}.temporary_until < now(), false)`

/** Akun yang boleh masuk. */
export const isUsable = sql<boolean>`(${users}.active AND NOT ${isEnded} AND NOT ${isExpired})`
