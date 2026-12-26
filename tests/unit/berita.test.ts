import { describe, expect, it } from 'vitest'
import { seedOf } from '@/components/ui/cover'
import { nearestTurn, poseOf, radiusOf, settled } from '@/features/landing/posts/ring'

describe('LP-10 cincin berita', () => {
  const pose = { x: 300, y: -120, angle: 1, radius: 400, size: 0.6 }

  it('semua kartu di cincin dulu, lalu semuanya di kisi sebelum panggungnya lewat', () => {
    for (const count of [1, 2, 6])
      for (let index = 0; index < count; index++) {
        expect(settled(0.3, index, count)).toBe(0)
        expect(settled(0.85, index, count)).toBe(1)
      }
  })

  it('kartu berangkat bergiliran', () => {
    expect(settled(0.5, 0, 6)).toBeGreaterThan(settled(0.5, 5, 6))
  })

  it('kartu yang sudah tiba tidak lagi digeser, supaya teksnya tajam dan bisa diklik', () => {
    expect(poseOf({ ...pose, open: 1 })).toBe('none')
    expect(poseOf({ ...pose, open: 0 })).toContain('translate3d(300.0px, -120.0px, 0)')
  })

  it('putaran penuh dibuang supaya kartunya tidak berputar berkali-kali saat pindah', () => {
    for (const angle of [0, 2, 9, -14, 100])
      expect(Math.abs(angle - nearestTurn(angle))).toBeLessThanOrEqual(Math.PI)
  })

  it('cincinnya melebar mengikuti jumlah kartu', () => {
    expect(radiusOf(6, 200)).toBeGreaterThan(radiusOf(5, 200))
    expect(radiusOf(1, 200)).toBeGreaterThan(0)
  })
})

it('sampul untuk judul yang sama selalu sama, dan judul lain berbeda', () => {
  expect(seedOf('Malam Keakraban')).toBe(seedOf('Malam Keakraban'))
  expect(seedOf('Malam Keakraban')).not.toBe(seedOf('Bakti Sosial'))
})
