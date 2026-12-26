/** Sama dengan nomor di 0001_akun_dan_peran.sql, dan tidak pernah berubah (PRN-01). */
export const ADMIN_ROLE_ID = '00000000-0000-7000-8000-000000000001'

const basic = { view: 'Lihat', write: 'Tulis', delete: 'Hapus' } as const

/**
 * Fitur yang haknya bisa dibagikan ke peran selain Admin (PRN-04), beserta tulisan setiap haknya.
 * Menu, pemeriksaan hak, dan layar pengaturan peran membaca daftar ini. Peran, pengguna, pengaturan,
 * dan database tidak ada di sini, karena hanya untuk Admin.
 */
export const features = {
  posts: { label: 'Berita', permissions: { ...basic, publish: 'Terbitkan' } },
  programs: { label: 'Program kerja', permissions: { ...basic, publish: 'Tampilkan di situs' } },
  events: { label: 'Kalender kegiatan', permissions: { ...basic, publish: 'Tampilkan di situs' } },
  meetings: { label: 'Notulensi', permissions: { ...basic, publish: 'Finalkan' } },
  members: {
    label: 'Anggota',
    permissions: { ...basic, contact: 'Lihat NIM dan kontak', export: 'Ekspor' },
  },
  inventory: { label: 'Inventaris', permissions: basic },
  audit: { label: 'Jejak audit', permissions: { view: basic.view } },
} as const satisfies Record<string, { label: string; permissions: Record<string, string> }>

export type Feature = keyof typeof features
export type Permission = {
  [Name in Feature]: `${Name}.${keyof (typeof features)[Name]['permissions'] & string}`
}[Feature]

/** Syarat membuka halaman atau menjalankan tindakan. */
export type Access = 'signed-in' | 'admin' | Permission

type Holder = { role: { isAdmin: boolean }; permissions: ReadonlySet<string> }

export function can({ role, permissions }: Holder, access: Access) {
  if (role.isAdmin || access === 'signed-in') return true
  return access !== 'admin' && permissions.has(access)
}

/** Setiap fitur beserta hak-haknya, siap ditampilkan. */
export const featureList = Object.entries(features).map(([name, { label, permissions }]) => ({
  name: name as Feature,
  label,
  permissions: Object.entries(permissions).map(([permission, label]) => ({
    name: `${name}.${permission}` as Permission,
    label,
  })),
}))

export const allPermissions = featureList.flatMap(({ permissions }) =>
  permissions.map(({ name }) => name),
)

export const featureOf = (permission: string) => permission.split('.')[0]

/** Hak apa pun atas sebuah fitur selalu disertai hak melihatnya. Urutannya mengikuti daftar di atas. */
export function withView(permissions: Iterable<string>) {
  const chosen = new Set(permissions)
  for (const name of [...chosen]) chosen.add(`${featureOf(name)}.view`)
  return allPermissions.filter((name) => chosen.has(name))
}
