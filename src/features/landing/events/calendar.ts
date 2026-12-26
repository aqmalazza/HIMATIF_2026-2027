import type { LandingEvent } from '@/server/content'

/*
 * Hitungan tanggal untuk kalender. Sebuah hari disimpan sebagai angka: banyaknya hari WIB sejak
 * 1 Januari 1970. Sebuah bulan disimpan sebagai tahun x 12 + bulan. Dengan begitu hasilnya sama di
 * server dan di perangkat pengunjung, apa pun zona waktunya. WIB tidak mengenal waktu musim panas.
 */
const WIB = 7 * 3_600_000
const DAY = 86_400_000

export const weekdays = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu']
export const months = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
]

export type CalendarEvent = Pick<
  LandingEvent,
  'title' | 'startAt' | 'endAt' | 'location' | 'url'
> & {
  /** Jadwal lengkap sebagai teks, disusun di server. */
  schedule: string
}

export const dayOf = (milliseconds: number) => Math.floor((milliseconds + WIB) / DAY)

/** Bagian hari ini yang sudah lewat, dari 0 sampai 1. */
export const shareOfDay = (milliseconds: number) => ((milliseconds + WIB) % DAY) / DAY

const utc = (day: number) => new Date(day * DAY)
export const dateOf = (day: number) => utc(day).getUTCDate()
export const monthOf = (day: number) => utc(day).getUTCFullYear() * 12 + utc(day).getUTCMonth()
export const isoOf = (day: number) => utc(day).toISOString().slice(0, 10)

/** Senin 0 sampai Minggu 6. Tanggal 1 Januari 1970 adalah hari Kamis. */
export const weekdayOf = (day: number) => (((day + 3) % 7) + 7) % 7

export const monthName = (month: number) => `${months[month % 12]} ${Math.floor(month / 12)}`

export const dayName = (day: number) =>
  `${weekdays[weekdayOf(day)]}, ${dateOf(day)} ${monthName(monthOf(day))}`

/** Nomor minggu dalam setahun menurut ISO: minggu pertama adalah yang memuat hari Kamis pertama. */
export function weekNumberOf(day: number) {
  const thursday = day - weekdayOf(day) + 3
  const newYear = Date.UTC(utc(thursday).getUTCFullYear(), 0, 1) / DAY
  return Math.floor((thursday - newYear) / 7) + 1
}

/** Semua minggu yang memuat bulan ini, dari Senin sampai Minggu. */
export function weeksOf(month: number) {
  const first = Date.UTC(Math.floor(month / 12), month % 12, 1) / DAY
  const weeks: number[][] = []
  for (let day = first - weekdayOf(first); day <= first || monthOf(day) === month; day += 7)
    weeks.push(Array.from({ length: 7 }, (_, index) => day + index))
  return weeks
}

/** Kegiatan yang berlangsung pada satu hari, termasuk yang berjalan beberapa hari. */
export const eventsOn = <T extends { startAt: string; endAt: string }>(events: T[], day: number) =>
  events.filter(
    // Yang selesai tepat tengah malam tidak dihitung di hari berikutnya.
    ({ startAt, endAt }) =>
      dayOf(Date.parse(startAt)) <= day && dayOf(Date.parse(endAt) - 1) >= day,
  )

/** Bulan mulai `from` yang punya kegiatan, beserta banyaknya. Paling banyak enam bulan. */
export function monthsWithEvents(events: { startAt: string }[], from: number) {
  const counts = new Map<number, number>()
  for (const { startAt } of events) {
    const month = monthOf(dayOf(Date.parse(startAt)))
    if (month >= from) counts.set(month, (counts.get(month) ?? 0) + 1)
  }
  return [...counts].toSorted(([a], [b]) => a - b).slice(0, 6)
}

/** Kegiatan yang belum selesai, dari yang terdekat. */
export const upcomingEvents = <T extends { startAt: string; endAt: string }>(
  events: T[],
  now: number,
  limit = 3,
) =>
  events
    .filter(({ endAt }) => Date.parse(endAt) > now)
    .toSorted((a, b) => Date.parse(a.startAt) - Date.parse(b.startAt))
    .slice(0, limit)
