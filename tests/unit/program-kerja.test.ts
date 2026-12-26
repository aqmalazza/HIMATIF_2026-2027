import { expect, test } from 'vitest'
import { openness } from '@/features/landing/programs/programs-animation'

test('LP-05 kartu program tertutup di tepi kanan dan terbuka penuh sebelum tengah layar', () => {
  expect(openness(1.2, 1.04, 0.58)).toBe(0)
  expect(openness(1.04, 1.04, 0.58)).toBe(0)
  expect(openness(0.58, 1.04, 0.58)).toBe(1)
  expect(openness(-3, 1.04, 0.58)).toBe(1)
  // Lebih dari separuhnya sudah terbuka di pertengahan jalan.
  expect(openness(0.81, 1.04, 0.58)).toBeCloseTo(0.75)
})
