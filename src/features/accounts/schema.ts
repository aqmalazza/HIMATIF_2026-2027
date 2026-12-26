import { z } from 'zod'
import {
  currentPassword,
  emailAddress,
  optionalDate,
  requiredText,
  ticked,
} from '@/server/action/fields'

const roleId = z.uuid('Pilih peran.')

export const newAccountInput = z.object({
  name: requiredText('Isi nama lengkap.', 120),
  email: emailAddress,
  roleId,
  /** Hari terakhir bertugas. */
  endsOn: optionalDate,
})
/** Form akun Ketua tidak punya pilihan peran, karena jabatannya hanya berpindah (PRN-02). */
export const accountInput = newAccountInput.extend({ id: z.uuid(), roleId: roleId.optional() })
export const accountIdInput = z.object({ id: z.uuid() })
export const resetInput = z.object({
  id: z.uuid(),
  removeTwoFactor: ticked,
  password: currentPassword,
})

/** Saringan dari alamat halamannya. Nilai yang tidak dikenal dianggap tidak ada. */
export const accountFilters = z.object({
  cari: z.string().max(100).catch(''),
  peran: z.uuid().optional().catch(undefined),
  status: z.enum(['aktif', 'nonaktif', 'semua']).catch('aktif'),
})
export type AccountFilters = z.output<typeof accountFilters>
