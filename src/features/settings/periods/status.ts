type Dates = { startsOn: string; endsOn: string }

/** Keadaan sebuah periode pada tanggal tertentu, misalnya "2026-12-27". */
export function periodStatus({ startsOn, endsOn }: Dates, today: string) {
  if (today < startsOn) return { tone: 'diam', label: 'Akan datang' } as const
  if (today > endsOn) return { tone: 'diam', label: 'Selesai' } as const
  return { tone: 'aktif', label: 'Berjalan' } as const
}
