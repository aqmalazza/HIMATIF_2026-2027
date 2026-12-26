import { z } from 'zod'
import { currentPassword, emailAddress } from '@/server/action/fields'

const appCode = z
  .string()
  .transform((text) => text.replaceAll(/\s/g, ''))
  .pipe(z.string().regex(/^\d{6}$/, 'Isi enam angka dari aplikasi.'))

export const signInInput = z.object({ email: emailAddress, password: currentPassword })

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
export const passwordInput = z.object({ password: currentPassword })
// Syarat kata sandi baru ada di @/server/auth/password.
export const changePasswordInput = z.object({ current: currentPassword, next: currentPassword })
export const appCodeInput = z.object({ code: appCode })
export const sessionInput = z.object({ id: z.uuid() })
