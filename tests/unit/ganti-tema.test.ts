import { expect, it } from 'vitest'
import { maskAt, rowsOf } from '@/components/theme/glitch'
import { random } from '@/components/motion/math'

const rows = rowsOf(14, random(5))

it('baris-barisnya memenuhi layar tanpa celah', () => {
  expect(rows[0]!.top).toBe(0)
  rows.slice(1).forEach(({ top }, index) => {
    const above = rows[index]!
    expect(top).toBeCloseTo(above.top + above.height)
  })
  expect(rows.at(-1)!.top + rows.at(-1)!.height).toBeCloseTo(1)
})

it('tema baru belum terlihat di awal, dan menutup seluruh layar di akhir', () => {
  /** Lebar setiap baris yang sudah terlihat. */
  const widths = (progress: number) =>
    [...maskAt(rows, progress, 1000, 800).matchAll(/M([\d.]+) [\d.]+H([\d.]+)/g)].map(
      ([, from, to]) => Number(to) - Number(from),
    )
  expect(widths(0)).toEqual(rows.map(() => 0))
  expect(widths(1)).toEqual(rows.map(() => 1000))
  // Di tengah jalan, setiap baris hanya bertambah lebar.
  const [early, late] = [widths(0.3), widths(0.5)]
  early.forEach((width, index) => expect(late[index]).toBeGreaterThanOrEqual(width))
})

it('yang belum tersapu persis sisa dari yang sudah tersapu', () => {
  const spans = (rest: boolean) =>
    [...maskAt(rows, 0.4, 1000, 800, rest).matchAll(/M([\d.]+) [\d.]+H([\d.]+)/g)].map(
      ([, from, to]) => [Number(from), Number(to)] as const,
    )
  const left = spans(true)
  spans(false).forEach(([from, to], index) => {
    const [restFrom, restTo] = left[index]!
    expect([from, restFrom].toSorted((a, b) => a - b)[0]).toBe(0)
    expect(to - from + restTo - restFrom).toBe(1000)
    expect(from === restTo || to === restFrom).toBe(true)
  })
})
