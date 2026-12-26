/** Semua tindakan yang tercatat di jejak audit beserta tulisannya di layar (AUD-01). */
export const auditActions = {
  'account.create': 'Membuat akun',
  'account.recover': 'Memulihkan akun lewat server',
  'account.sign-in': 'Masuk',
  'account.sign-in-failed': 'Salah kata sandi atau kode',
  'account.sign-out': 'Keluar',
  'account.password-change': 'Mengganti kata sandi',
  'account.two-factor-start': 'Mulai memasang kode dua langkah',
  'account.two-factor-enable': 'Menyalakan kode dua langkah',
  'account.two-factor-reset': 'Mengganti aplikasi kode dua langkah',
  'account.recovery-codes-renew': 'Membuat ulang kode pemulihan',
  'account.recovery-code-use': 'Masuk dengan kode pemulihan',
  'account.session-end': 'Mengeluarkan perangkat',
} as const

export type AuditAction = keyof typeof auditActions
