import { describe, expect, it } from 'vitest'
import { countdownText, formatDate, formatSchedule, initials } from '@/features/landing/format'

describe('waktu kegiatan (DTA-03)', () => {
  it('ditampilkan sebagai WIB', () => {
    expect(formatSchedule('2027-01-15T02:00:00Z', '2027-01-15T16:00:00+07:00')).toBe(
      '15 Januari 2027, 09.00–16.00 WIB',
    )
  })

  it('kegiatan lebih dari satu hari menulis kedua tanggal', () => {
    expect(formatSchedule('2027-03-20T08:00:00+07:00', '2027-03-21T17:00:00+07:00')).toBe(
      '20 Maret 2027, 08.00–21 Maret 2027, 17.00 WIB',
    )
  })

  it('tanggal berita tidak bergeser', () => {
    expect(formatDate('2026-12-01')).toBe('1 Desember 2026')
  })
})

describe('hitung mundur (LP-06)', () => {
  const start = '2027-01-15T09:00:00+07:00'
  const end = '2027-01-15T16:00:00+07:00'
  const at = (iso: string) => countdownText(Date.parse(iso), start, end)

  it.each([
    ['2027-01-13T05:48:00+07:00', '2 hari 3 jam 12 menit'],
    ['2027-01-15T08:59:30+07:00', '0 hari 0 jam 1 menit'],
    [start, 'Sedang berlangsung'],
    [end, 'Sudah selesai'],
  ])('pada %s: %s', (now, text) => {
    expect(at(now)).toBe(text)
  })
})

describe('inisial pengurus (LP-08)', () => {
  it.each([
    ['Budi Santoso Putra', 'BS'],
    ['Budi', 'B'],
    ['[CONTOH] Nama Ketua', 'NK'],
  ])('%s menjadi %s', (name, result) => {
    expect(initials(name)).toBe(result)
  })
})
