import { describe, expect, it } from 'vitest'
import {
  formatDate,
  formatDay,
  formatDayHeading,
  formatExact,
  formatMoment,
  formatMomentAlone,
  formatSortable,
  greeting,
  isoDate,
} from '@/components/panel/time'

const wib = (time: string) => new Date(`${time}+07:00`)

describe('waktu di dashboard', () => {
  const now = wib('2027-01-01T00:30:00')

  it('memakai tanggal WIB, bukan tanggal di server', () => {
    expect(formatDay(now)).toBe('Jumat, 1 Januari 2027')
    expect(isoDate(now)).toBe('2027-01-01')
  })

  it('menulis judul harian, waktu yang tepat, dan waktu yang bisa diurutkan', () => {
    expect(formatDayHeading(now, now)).toBe('Hari ini')
    expect(formatDayHeading(wib('2026-12-31T23:59:00'), now)).toBe('Kemarin')
    expect(formatDayHeading(wib('2026-12-24T10:00:00'), now)).toBe('Kamis, 24 Desember 2026')
    expect(formatExact(now)).toBe('Jumat, 1 Januari 2027 00.30.00 WIB')
    expect(formatSortable(now)).toBe('2027-01-01 00:30:00')
  })

  it('tanggal tanpa jam tidak bergeser harinya', () => {
    expect(formatDate('2027-06-30')).toBe('30 Juni 2027')
    expect(formatDate(wib('2027-06-30T00:10:00'))).toBe('30 Juni 2027')
  })

  it('diawali huruf besar jika berdiri sendiri', () => {
    expect(formatMomentAlone(now, now)).toBe('Hari ini 00.30')
    expect(formatMomentAlone(wib('2026-12-05T08:00:00'), now)).toBe('5 Desember 2026 08.00')
  })

  it.each([
    ['2027-01-01T00:05:00', 'hari ini 00.05'],
    ['2026-12-31T23:50:00', 'kemarin 23.50'],
    ['2026-12-05T08:00:00', '5 Desember 2026 08.00'],
  ])('%s ditulis %s', (at, text) => {
    expect(formatMoment(wib(at), now)).toBe(text)
  })

  it('tidak menulis tahun yang sama', () => {
    expect(formatMoment(wib('2027-03-05T08:00:00'), wib('2027-08-17T10:00:00'))).toBe(
      '5 Maret 08.00',
    )
  })

  it.each([
    ['02:59', 'malam'],
    ['03:00', 'pagi'],
    ['11:00', 'siang'],
    ['15:00', 'sore'],
    ['18:00', 'malam'],
  ])('jam %s disapa selamat %s', (clock, part) => {
    expect(greeting(wib(`2027-01-01T${clock}:00`))).toBe(`Selamat ${part}`)
  })
})
