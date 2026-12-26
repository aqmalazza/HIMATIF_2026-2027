// Semua waktu ditampilkan sebagai WIB (DAT-05), di mana pun server berada.
const zone = { timeZone: 'Asia/Jakarta' } as const
const date = { ...zone, day: 'numeric', month: 'long' } as const
const shortDay = new Intl.DateTimeFormat('id-ID', date)
const longDay = new Intl.DateTimeFormat('id-ID', { ...date, year: 'numeric' })
const day = new Intl.DateTimeFormat('id-ID', { ...date, year: 'numeric', weekday: 'long' })
const clock = new Intl.DateTimeFormat('id-ID', { ...zone, hour: '2-digit', minute: '2-digit' })
const exact = new Intl.DateTimeFormat('id-ID', { ...zone, timeStyle: 'medium' })
const sortable = new Intl.DateTimeFormat('sv-SE', {
  ...zone,
  dateStyle: 'short',
  timeStyle: 'medium',
})
const hour = new Intl.DateTimeFormat('en-GB', { ...zone, hour: '2-digit', hourCycle: 'h23' })
const isoDay = new Intl.DateTimeFormat('en-CA', zone)

/** Contoh: "Sabtu, 26 Desember 2026". */
export const formatDay = (at: Date) => day.format(at)

/** Tanggal di Indonesia barat, misalnya "2026-12-26". */
export const isoDate = (at: Date) => isoDay.format(at)

/** Contoh: "30 Juni 2027". Tanggal tanpa jam ditulis "2027-06-30". */
export const formatDate = (at: Date | string) =>
  longDay.format(typeof at === 'string' ? new Date(`${at}T12:00:00+07:00`) : at)

/** Contoh: "20.14". */
export const formatClock = (at: Date) => clock.format(at)

/** Contoh: "Sabtu, 26 Desember 2026 20.14.05 WIB". */
export const formatExact = (at: Date) => `${day.format(at)} ${exact.format(at)} WIB`

/** Contoh: "2026-12-26 20:14:05", yang dikenali sebagai waktu oleh Excel dan bisa diurutkan. */
export const formatSortable = (at: Date) => sortable.format(at)

/** Dua hari terakhir punya sebutan sendiri. */
function nameOfDay(at: Date, now: Date) {
  const days = (Date.parse(isoDay.format(now)) - Date.parse(isoDay.format(at))) / 86_400_000
  return ['hari ini', 'kemarin'][days]
}

const capitalized = (text: string) => text[0]!.toUpperCase() + text.slice(1)

/** Contoh: "hari ini 20.14", "kemarin 20.14", atau "24 Desember 20.14". */
export function formatMoment(at: Date, now: Date) {
  const sameYear = isoDay.format(at).slice(0, 4) === isoDay.format(now).slice(0, 4)
  const date = nameOfDay(at, now) ?? (sameYear ? shortDay.format(at) : longDay.format(at))
  return `${date} ${clock.format(at)}`
}

/** Untuk waktu yang berdiri sendiri, misalnya "Hari ini 20.14" di sebuah kolom. */
export const formatMomentAlone = (at: Date, now: Date) => capitalized(formatMoment(at, now))

/** Judul kelompok harian: "Hari ini", "Kemarin", atau "Kamis, 24 Desember 2026". */
export const formatDayHeading = (at: Date, now: Date) =>
  capitalized(nameOfDay(at, now) ?? day.format(at))

/** Sapaan menurut jam di Indonesia barat. */
export function greeting(now: Date) {
  const at = Number(hour.format(now))
  if (at >= 3 && at < 11) return 'Selamat pagi'
  if (at >= 11 && at < 15) return 'Selamat siang'
  if (at >= 15 && at < 18) return 'Selamat sore'
  return 'Selamat malam'
}
