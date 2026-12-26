import { expect, test } from 'vitest'
import { openness, slideAt } from '@/features/landing/programs/programs-animation'

test('LP-05 kartu program tertutup di tepi kanan dan terbuka penuh sebelum tengah layar', () => {
  expect(openness(1.2, 1.04, 0.58)).toBe(0)
  expect(openness(1.04, 1.04, 0.58)).toBe(0)
  expect(openness(0.58, 1.04, 0.58)).toBe(1)
  expect(openness(-3, 1.04, 0.58)).toBe(1)
  // Lebih dari separuhnya sudah terbuka di pertengahan jalan.
  expect(openness(0.81, 1.04, 0.58)).toBeCloseTo(0.75)
})

test('LP-05 section berikutnya baru masuk setelah kartu terakhir, menempel di ujung jalurnya', () => {
  const size = { distance: 3000, length: 2000, width: 1000, entry: 1000 }
  expect(slideAt(0, size)).toEqual({ moved: 0, entered: 0 })
  expect(slideAt(2000, size)).toEqual({ moved: 3000, entered: 0 })
  expect(slideAt(2499, size)).toEqual({ moved: 3500, entered: 0.5 })
  // Safari membulatkan posisi gulir, jadi section-nya sudah tepat di tempat sebelum piksel terakhir.
  expect(slideAt(2998, size)).toEqual({ moved: 4000, entered: 1 })
  expect(slideAt(3000, size)).toEqual({ moved: 4000, entered: 1 })
  // Tanpa section berikutnya, jalurnya berhenti di ujungnya.
  expect(slideAt(9000, { ...size, entry: 0 })).toEqual({ moved: 3000, entered: 0 })
})
