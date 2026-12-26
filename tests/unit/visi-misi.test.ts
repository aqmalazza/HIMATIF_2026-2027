import { describe, expect, it } from 'vitest'
import { objects } from '@/features/landing/vision/shaders/objects'
import { readingPlace } from '@/features/landing/vision/vision-animation'
import { follow, shiftOf, shownStep } from '@/features/landing/vision/vision-stage'
import { contentSchemas } from '@/server/content/schema'
import vision from '../../content/vision.json'

describe('posisi baca Visi Misi', () => {
  // Tiga teks berjarak satu setengah layar, dan dibaca 300 piksel dari atas layar setinggi 800.
  const rests = [300, 300, 300]
  const at = (scrolled: number) =>
    readingPlace(
      [300, 1500, 2700].map((top) => top - scrolled),
      rests,
      800,
    )

  it('tepat di angka bulat saat sebuah teks di tempat bacanya', () => {
    expect([0, 1200, 2400].map(at)).toEqual([0, 1, 2])
  })

  it('tidak berubah sebelum teks berikutnya masuk layar, lalu mengikuti perjalanannya', () => {
    expect(at(-500)).toBe(0)
    expect(at(690)).toBe(0)
    expect(at(950)).toBe(0.5)
    expect(at(2150)).toBe(1.5)
    expect(at(9000)).toBe(2)
  })
})

it('benda berganti selama teks berikutnya naik, dan sudah utuh sebelum teksnya tiba', () => {
  expect(shiftOf(2)).toEqual({ from: 2, shift: 0 })
  expect(shiftOf(2.2).shift).toBeCloseTo(0)
  expect(shiftOf(2.575).shift).toBeCloseTo(0.5)
  expect(shiftOf(2.95).shift).toBeCloseTo(1)
  expect([2, 2.57, 2.58, 3].map(shownStep)).toEqual([2, 2, 3, 3])
})

it('secepat apa pun digulir, pergantiannya tetap sempat terlihat', () => {
  /** Lama bendanya terlihat pecah, dalam detik, saat langsung digulir ke langkah lain. */
  const seconds = (goal: number, rate: number) => {
    let [now, frames, broken] = [0, 0, 0]
    while (Math.abs(goal - now) > 0.01) {
      now = follow(now, goal, 1 / rate)
      if (shiftOf(now).shift % 1) broken++
      if (++frames > rate * 10) throw new Error('tidak pernah sampai')
    }
    return broken / rate
  }
  for (const rate of [10, 60]) {
    expect(seconds(1, rate)).toBeGreaterThan(1.3)
    expect(seconds(1, rate)).toBeLessThan(1.8)
    // Melompati banyak langkah tidak membuat bendanya tertinggal lama.
    expect(seconds(5, rate)).toBeLessThan(3.5)
  }
})

it('visi dan setiap misi punya bendanya sendiri', () => {
  const { missions } = contentSchemas['vision.json'].parse(vision)
  expect(objects.length).toBeGreaterThanOrEqual(missions.length + 1)
  // Judul misi harus berupa kata dari kalimatnya sendiri, bukan karangan.
  for (const { keyword, text } of missions)
    expect(text.toLowerCase()).toContain(keyword.toLowerCase())
})
