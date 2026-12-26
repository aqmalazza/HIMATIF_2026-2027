/**
 * Semua tindakan yang tercatat di jejak audit beserta tulisannya di layar, dikelompokkan menurut
 * fiturnya (AUD-01). Nama lengkapnya "kelompok.tindakan", misalnya "account.create".
 */
export const auditCatalog = {
  account: {
    label: 'Akun',
    actions: {
      create: 'Membuat akun',
      update: 'Mengubah akun',
      deactivate: 'Menonaktifkan akun',
      activate: 'Mengaktifkan akun lagi',
      'password-reset': 'Mengatur ulang kata sandi',
      recover: 'Memulihkan akun lewat server',
      'sign-in': 'Masuk',
      'sign-in-failed': 'Salah kata sandi atau kode',
      'sign-out': 'Keluar',
      'password-change': 'Mengganti kata sandi',
      'two-factor-start': 'Mulai memasang kode dua langkah',
      'two-factor-enable': 'Menyalakan kode dua langkah',
      'two-factor-reset': 'Mengganti aplikasi kode dua langkah',
      'recovery-codes-renew': 'Membuat ulang kode pemulihan',
      'recovery-code-use': 'Masuk dengan kode pemulihan',
      'session-end': 'Mengeluarkan perangkat',
    },
  },
  role: {
    label: 'Peran',
    actions: {
      create: 'Menambah peran',
      update: 'Mengubah peran',
      delete: 'Menghapus peran',
    },
  },
  period: {
    label: 'Periode',
    actions: {
      create: 'Menambah periode',
      update: 'Mengubah periode',
      delete: 'Menghapus periode',
    },
  },
  department: {
    label: 'Departemen',
    actions: {
      create: 'Menambah departemen',
      update: 'Mengubah departemen',
      delete: 'Menghapus departemen',
    },
  },
  audit: { label: 'Jejak audit', actions: { export: 'Mengekspor jejak audit' } },
} as const satisfies Record<string, { label: string; actions: Record<string, string> }>

type Catalog = typeof auditCatalog
export type AuditAction = {
  [Group in keyof Catalog]: `${Group}.${keyof Catalog[Group]['actions'] & string}`
}[keyof Catalog]

const labels = new Map<string, string>(
  Object.entries(auditCatalog).flatMap(([group, { actions }]) =>
    Object.entries(actions).map(([name, label]): [string, string] => [`${group}.${name}`, label]),
  ),
)

/** Tulisan sebuah tindakan. Yang sudah dihapus dari daftar tetap tampil dengan nama aslinya. */
export const actionLabel = (action: string) => labels.get(action) ?? action

/** Dua cara berhasil masuk. Dipakai untuk menghitung kapan sebuah akun terakhir masuk. */
export const signInActions = [
  'account.sign-in',
  'account.recovery-code-use',
] satisfies AuditAction[]
