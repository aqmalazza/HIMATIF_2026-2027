import { z } from 'zod'

// Batas panjangnya hanya menahan isian yang tidak masuk akal. Syarat kata sandi baru ada di
// @/server/auth/password.
const password = z.string('Isi kata sandi.').min(1, 'Isi kata sandi.').max(300, 'Terlalu panjang.')
const appCode = z
  .string()
  .transform((text) => text.replaceAll(/\s/g, ''))
  .pipe(z.string().regex(/^\d{6}$/, 'Isi enam angka dari aplikasi.'))

export const signInInput = z.object({
  email: z
    .string('Isi email.')
    .trim()
    .toLowerCase()
    .max(254, 'Terlalu panjang.')
    .pipe(z.email('Isi alamat email yang lengkap.')),
  password,
})

export const signInCodeInput = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('app'), code: appCode }),
  z.object({
    kind: z.literal('recovery'),
    // Boleh ditulis dengan huruf besar, spasi, atau tanpa tanda hubung.
    code: z
      .string()
      .transform((text) => text.toLowerCase().replaceAll(/[^a-z\d]/g, ''))
      .pipe(z.string().length(10, 'Kode pemulihan berisi sepuluh huruf dan angka.')),
  }),
])

export const nothing = z.object({})
export const passwordInput = z.object({ password })
export const changePasswordInput = z.object({ current: password, next: password })
export const appCodeInput = z.object({ code: appCode })
export const sessionInput = z.object({ id: z.uuid() })
