type Account = { active: boolean; ended: boolean; expired: boolean; mustChangePassword: boolean }

/** Keadaan sebuah akun dalam satu istilah. Urutannya dari alasan yang paling menentukan. */
export function statusOf({ active, ended, expired, mustChangePassword }: Account) {
  if (!active) return { tone: 'diam', label: 'Nonaktif' } as const
  if (ended) return { tone: 'diam', label: 'Berakhir' } as const
  if (expired) return { tone: 'perhatian', label: 'Perlu sandi baru' } as const
  if (mustChangePassword) return { tone: 'diam', label: 'Belum dipakai' } as const
  return { tone: 'aktif', label: 'Aktif' } as const
}
