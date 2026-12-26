import { z } from 'zod'

// Isian form yang dipakai banyak fitur.

export const requiredText = (missing: string, max: number) =>
  z.string(missing).trim().min(1, missing).max(max, `Paling banyak ${max} huruf.`)

export const optionalText = (max: number) =>
  z.string().trim().max(max, `Paling banyak ${max} huruf.`).default('')

export const emailAddress = z
  .string('Isi email.')
  .trim()
  .toLowerCase()
  .max(254, 'Terlalu panjang.')
  .pipe(z.email('Isi alamat email yang lengkap.'))

/** Kata sandi yang sudah ada. Batasnya hanya menahan isian yang tidak masuk akal. */
export const currentPassword = z
  .string('Isi kata sandi.')
  .min(1, 'Isi kata sandi.')
  .max(300, 'Terlalu panjang.')

/** Tanggal yang wajib diisi, misalnya "2027-06-30". */
export const requiredDate = (missing: string) => z.iso.date(missing)

/** Tanggal yang boleh dikosongkan. */
export const optionalDate = z
  .string()
  .default('')
  .transform((text) => text || null)
  .pipe(z.iso.date('Isi tanggal yang lengkap.').nullable())

/** Kotak centang. Yang tidak dicentang tidak dikirim oleh peramban. */
export const ticked = z.literal('on').optional().transform(Boolean)
