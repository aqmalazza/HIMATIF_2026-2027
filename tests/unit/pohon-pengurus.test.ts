import { expect, test } from 'vitest'
import { growth } from '@/features/landing/officers/growing-lines'

test('LP-08 garis pohon tumbuh dari nol sampai penuh mengikuti gulir', () => {
  const line = { top: 2000, height: 40 }
  const screen = 800
  // Ujung atasnya baru menyentuh 88% tinggi layar.
  expect(growth(line, 2000 - 0.88 * screen, screen)).toBe(0)
  expect(growth(line, 0, screen)).toBe(0)
  // Ujung bawahnya sudah sampai 62% tinggi layar.
  expect(growth(line, 2040 - 0.62 * screen, screen)).toBe(1)
  expect(growth(line, 9000, screen)).toBe(1)
  const half = growth(line, 2020 - 0.75 * screen, screen)
  expect(half).toBeCloseTo(0.5)
})
