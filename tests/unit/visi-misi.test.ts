import { describe, expect, it } from 'vitest'
import { objects } from '@/features/landing/vision/shaders/objects'
import { readingPlace } from '@/features/landing/vision/vision-animation'
import { shiftOf, shownStep } from '@/features/landing/vision/vision-stage'
import { contentSchemas } from '@/server/content/schema'
import vision from '../../content/vision.json'

describe('posisi baca Visi Misi', () => {
  const centers = [400, 1200, 2400]

  it('tepat di angka bulat saat sebuah langkah di tengah layar', () => {
    expect(centers.map((_, index) => readingPlace(centers, centers[index]!))).toEqual([0, 1, 2])
  })

  it('bergerak rata di antara dua langkah dan tidak keluar dari langkah yang ada', () => {
    expect(readingPlace(centers, 800)).toBe(0.5)
    expect(readingPlace(centers, 2100)).toBe(1.75)
    expect(readingPlace(centers, -500)).toBe(0)
    expect(readingPlace(centers, 9000)).toBe(2)
  })
})

it('benda utuh saat langkahnya dibaca, dan sudah berganti sebelum langkah berikutnya terbaca', () => {
  expect(shiftOf(2)).toEqual({ from: 2, shift: 0 })
  expect(shiftOf(2.12).shift).toBe(0)
  expect(shiftOf(2.27).shift).toBeCloseTo(0.5)
  expect(shiftOf(2.4).shift).toBe(1)
  expect([2, 2.26, 2.28, 3].map(shownStep)).toEqual([2, 2, 3, 3])
})

it('visi dan setiap misi punya bendanya sendiri', () => {
  const { missions } = contentSchemas['vision.json'].parse(vision)
  expect(objects.length).toBeGreaterThanOrEqual(missions.length + 1)
  // Judul misi harus berupa kata dari kalimatnya sendiri, bukan karangan.
  for (const { keyword, text } of missions)
    expect(text.toLowerCase()).toContain(keyword.toLowerCase())
})
