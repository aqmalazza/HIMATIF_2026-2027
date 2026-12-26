import { z } from 'zod'

/** Pilihan "Orang" untuk catatan yang pelakunya bukan akun, misalnya percobaan masuk yang gagal. */
export const NO_ACCOUNT = 'tanpa-akun'

/** Saringan dari alamat halamannya. Nilai yang tidak dikenal dianggap tidak ada (AUD-05). */
export const auditFilters = z.object({
  orang: z
    .union([z.uuid(), z.literal(NO_ACCOUNT)])
    .optional()
    .catch(undefined),
  /** Satu kelompok, misalnya "account", atau satu tindakan, misalnya "account.create". */
  kegiatan: z
    .string()
    .regex(/^[a-z-]+(\.[a-z-]+)?$/)
    .optional()
    .catch(undefined),
  dari: z.iso.date().optional().catch(undefined),
  sampai: z.iso.date().optional().catch(undefined),
  /** Nomor data yang dicatat, untuk tautan dari riwayatnya (AUD-06). */
  data: z.uuid().optional().catch(undefined),
})
export type AuditFilters = z.output<typeof auditFilters>

/** Ditambah nomor catatan terakhir di halaman sebelumnya. */
export const auditPage = auditFilters.extend({ sebelum: z.uuid().optional().catch(undefined) })
