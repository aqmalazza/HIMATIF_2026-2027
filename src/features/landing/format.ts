// Semua waktu kegiatan ditampilkan sebagai WIB (DTA-03), di mana pun server berada.
const wib = { timeZone: 'Asia/Jakarta' } as const

const date = new Intl.DateTimeFormat('id-ID', { ...wib, dateStyle: 'long' })
const time = new Intl.DateTimeFormat('id-ID', { ...wib, hour: '2-digit', minute: '2-digit' })
const year = new Intl.DateTimeFormat('id-ID', { ...wib, year: 'numeric' })
const plainDate = new Intl.DateTimeFormat('id-ID', { timeZone: 'UTC', dateStyle: 'long' })

/** Tanggal tanpa jam, contoh: 2027-01-15 menjadi "15 Januari 2027". */
export const formatDate = (isoDate: string) => plainDate.format(new Date(isoDate))

const month = new Intl.DateTimeFormat('id-ID', { timeZone: 'UTC', month: 'long', year: 'numeric' })

/** Bulan dan tahunnya saja, contoh: 2027-01-15 menjadi "Januari 2027". */
export const formatMonth = (isoDate: string) => month.format(new Date(isoDate))

export const formatYear = (value: Date) => year.format(value)

export function formatSchedule(startAt: string, endAt: string) {
  const start = new Date(startAt)
  const end = new Date(endAt)
  const startText = `${date.format(start)}, ${time.format(start)}`
  const isSameDay = date.format(start) === date.format(end)
  const endText = isSameDay ? time.format(end) : `${date.format(end)}, ${time.format(end)}`
  return `${startText}–${endText} WIB`
}

/** Teks hitung mundur. Dibulatkan ke atas supaya tidak menampilkan 0 menit sebelum dimulai. */
export function countdownText(now: number, startAt: string, endAt: string) {
  if (now >= Date.parse(endAt)) return 'Sudah selesai'
  const minutes = Math.ceil((Date.parse(startAt) - now) / 60_000)
  if (minutes <= 0) return 'Sedang berlangsung'
  const days = Math.floor(minutes / 1440)
  const hours = Math.floor((minutes % 1440) / 60)
  return `${days} hari ${hours} jam ${minutes % 60} menit`
}

const numberWords = ['nol', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan']

/** Bilangan kecil sebagai kata, contoh: 4 menjadi "empat". */
export const numberWord = (value: number) => numberWords[value] ?? String(value)

/** Nomor urut dua angka, contoh: 1 menjadi "01". */
export const twoDigits = (value: number) => String(value).padStart(2, '0')

/** Inisial nama untuk pengurus tanpa foto, contoh: "Budi Santoso" menjadi "BS". */
export const initials = (name: string) =>
  name
    .replace('[CONTOH]', '')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join('')
