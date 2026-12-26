/**
 * Nama setiap nilai yang dicatat, seperti yang tampil di layar. Nilai yang belum diberi nama di sini
 * ditolak TypeScript saat dicatat.
 */
export const auditFields = {
  name: 'Nama',
  shortName: 'Singkatan',
  description: 'Keterangan',
  email: 'Email',
  role: 'Peran',
  active: 'Aktif',
  startsOn: 'Mulai',
  endsOn: 'Berakhir',
  permissions: 'Hak',
  twoFactorRemoved: 'Kode dua langkah dimatikan',
  /** Perangkat yang dikeluarkan dari akunnya. */
  device: 'Yang dikeluarkan',
  step: 'Langkah',
} as const

export type AuditField = keyof typeof auditFields
export type AuditValues = Partial<Record<AuditField, unknown>>
