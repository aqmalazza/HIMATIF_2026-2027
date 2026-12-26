import { describe, expect, test } from 'vitest'
import { createMarqueeMotion } from '@/features/landing/marquee/marquee-motion'

const PERIOD = 1500
const FRAME = 1 / 60

/** Menjalankan gerak selama `frames` langkah, dengan jarak gulir yang sama tiap langkah. */
function run(motion: ReturnType<typeof createMarqueeMotion>, frames: number, scrolled: number) {
  let distance = 0
  for (let i = 0; i < frames; i++) {
    const before = motion.x
    const step = motion.step(FRAME, scrolled, PERIOD) - before
    // Loncatan satu ulangan tidak terlihat, jadi tidak dihitung sebagai jarak.
    distance += step - Math.round(step / PERIOD) * PERIOD
  }
  return distance
}

describe('teks berjalan', () => {
  test('tetap melaju dengan laju yang sama selama halaman tidak digulir', () => {
    const motion = createMarqueeMotion()
    const first = run(motion, 60, 0)
    expect(first).toBeLessThan(-60)
    run(motion, 1200, 0)
    expect(run(motion, 60, 0)).toBeCloseTo(first)
  })

  test('melaju searah gulir, dan makin cepat digulir makin laju', () => {
    const still = run(createMarqueeMotion(), 60, 0)
    const slow = run(createMarqueeMotion(), 60, 4)
    const fast = run(createMarqueeMotion(), 60, 20)
    expect(slow).toBeLessThan(still * 1.5)
    expect(fast).toBeLessThan(slow * 2)
    expect(run(createMarqueeMotion(), 60, -4)).toBeGreaterThan(60)
  })

  test('setelah digulir, melaju terus ke arah gulir terakhir', () => {
    for (const scrolled of [14, -14]) {
      const motion = createMarqueeMotion()
      run(motion, 40, scrolled)
      run(motion, 180, 0)
      expect(run(motion, 60, 0) * Math.sign(scrolled)).toBeLessThan(-60)
    }
  })

  test('di perangkat lambat pun geserannya tidak melewati setengah ulangan', () => {
    for (const rate of [2, 5, 12, 60]) {
      const motion = createMarqueeMotion()
      motion.step(1 / rate, 900, PERIOD)
      for (let i = 0; i < rate * 30; i++) {
        motion.step(1 / rate, 0, PERIOD)
        expect(Math.abs(motion.x), `${rate} frame per detik`).toBeLessThanOrEqual(PERIOD / 2)
      }
    }
  })
})
