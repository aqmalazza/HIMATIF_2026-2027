import { describe, expect, it } from 'vitest'
import {
  dateOf,
  dayName,
  dayOf,
  eventsOn,
  isoOf,
  monthName,
  monthOf,
  monthsWithEvents,
  shareOfDay,
  weekdayOf,
  weekNumberOf,
  weeksOf,
} from '@/features/landing/events/calendar'

const at = (text: string) => Date.parse(text)
const day = (iso: string) => dayOf(at(`${iso}T12:00:00+07:00`))

describe('LP-06 kalender mengikuti waktu WIB', () => {
  it('hari berganti tepat tengah malam WIB, bukan tengah malam di zona lain', () => {
    expect(isoOf(dayOf(at('2026-12-31T23:59:59+07:00')))).toBe('2026-12-31')
    expect(isoOf(dayOf(at('2027-01-01T00:00:00+07:00')))).toBe('2027-01-01')
    expect(shareOfDay(at('2027-01-01T00:00:00+07:00'))).toBe(0)
    expect(shareOfDay(at('2027-01-01T18:00:00+07:00'))).toBe(0.75)
  })

  it('nama hari, bulan, dan nomor minggu benar, juga di pergantian tahun', () => {
    expect(dayName(day('2026-12-26'))).toBe('Sabtu, 26 Desember 2026')
    expect(dayName(day('2028-02-29'))).toBe('Selasa, 29 Februari 2028')
    expect(
      ['2026-12-31', '2027-01-03', '2027-01-04', '2024-12-30'].map(day).map(weekNumberOf),
    ).toEqual([53, 53, 1, 1])
  })

  it('setiap bulan berisi minggu utuh dari Senin, memuat seluruh tanggalnya', () => {
    for (let month = monthOf(day('2026-01-01')); month < monthOf(day('2030-01-01')); month++) {
      const weeks = weeksOf(month)
      const days = weeks.flat()
      expect(weeks.every((week) => week.length === 7 && weekdayOf(week[0]!) === 0)).toBe(true)
      expect(days.every((value, index) => value === days[0]! + index)).toBe(true)
      const inside = days.filter((value) => monthOf(value) === month)
      expect(dateOf(inside[0]!)).toBe(1)
      expect(monthOf(inside.at(-1)! + 1)).toBe(month + 1)
      // Tidak ada baris yang seluruhnya milik bulan lain.
      for (const week of weeks) expect(week.some((value) => monthOf(value) === month)).toBe(true)
    }
    expect(monthName(monthOf(day('2027-05-09')))).toBe('Mei 2027')
  })
})

describe('kegiatan di kalender', () => {
  const event = (startAt: string, endAt: string) => ({ startAt, endAt })
  const single = event('2027-01-15T09:00:00+07:00', '2027-01-15T16:00:00+07:00')
  const long = event('2027-01-30T08:00:00+07:00', '2027-02-02T00:00:00+07:00')

  it('muncul di setiap hari yang dilaluinya, termasuk lintas bulan', () => {
    const days = [day('2027-01-29'), day('2027-01-30'), day('2027-02-01'), day('2027-02-02')]
    expect(days.map((value) => eventsOn([single, long], value).length)).toEqual([0, 1, 1, 0])
    expect(eventsOn([single, long], day('2027-01-15'))).toEqual([single])
  })

  it('pintasan bulan hanya menghitung bulan ini dan sesudahnya', () => {
    const january = monthOf(day('2027-01-01'))
    const past = event('2026-11-01T08:00:00+07:00', '2026-11-01T09:00:00+07:00')
    const march = event('2027-03-01T08:00:00+07:00', '2027-03-01T09:00:00+07:00')
    expect(monthsWithEvents([march, past, single, long], january)).toEqual([
      [january, 2],
      [january + 2, 1],
    ])
  })
})
