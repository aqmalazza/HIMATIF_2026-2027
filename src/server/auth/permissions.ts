/** Sama dengan nomor di 0001_akun_dan_peran.sql, dan tidak pernah berubah (PRN-01). */
export const ADMIN_ROLE_ID = '00000000-0000-7000-8000-000000000001'

/**
 * Fitur yang haknya bisa dibagikan ke peran selain Admin (PRN-04). Menu, pemeriksaan hak, dan layar
 * pengaturan peran membaca daftar ini. Peran, pengguna, pengaturan, dan database tidak ada di sini,
 * karena hanya untuk Admin.
 */
export const features = {
  posts: { label: 'Berita', permissions: ['view', 'write', 'publish', 'delete'] },
  programs: { label: 'Program kerja', permissions: ['view', 'write', 'publish', 'delete'] },
  events: { label: 'Kalender kegiatan', permissions: ['view', 'write', 'publish', 'delete'] },
  meetings: { label: 'Notulensi', permissions: ['view', 'write', 'publish', 'delete'] },
  members: { label: 'Anggota', permissions: ['view', 'write', 'delete', 'contact', 'export'] },
  inventory: { label: 'Inventaris', permissions: ['view', 'write', 'delete'] },
  audit: { label: 'Jejak audit', permissions: ['view'] },
} as const satisfies Record<string, { label: string; permissions: readonly string[] }>

export type Feature = keyof typeof features
export type Permission = {
  [Name in Feature]: `${Name}.${(typeof features)[Name]['permissions'][number]}`
}[Feature]

/** Syarat membuka halaman atau menjalankan tindakan. */
export type Access = 'signed-in' | 'admin' | Permission

type Holder = { role: { isAdmin: boolean }; permissions: ReadonlySet<string> }

export function can({ role, permissions }: Holder, access: Access) {
  if (role.isAdmin || access === 'signed-in') return true
  return access !== 'admin' && permissions.has(access)
}
