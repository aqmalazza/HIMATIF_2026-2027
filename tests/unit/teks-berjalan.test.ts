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
  test('diam di posisi utuh selama halaman tidak digulir', () => {
    const motion = createMarqueeMotion()
    run(motion, 120, 0)
    expect(motion.x).toBe(0)
  })

  test('melaju searah gulir, dan makin cepat digulir makin laju', () => {
    const slow = run(createMarqueeMotion(), 60, 4)
    const fast = run(createMarqueeMotion(), 60, 20)
    expect(slow).toBeLessThan(-60)
    expect(fast).toBeLessThan(slow * 2)
    expect(run(createMarqueeMotion(), 60, -4)).toBeCloseTo(-slow)
  })

  test('berhenti di posisi utuh setelah digulir sejauh apa pun', () => {
    for (const frames of [7, 40, 95, 200]) {
      const motion = createMarqueeMotion()
      run(motion, frames, 14)
      run(motion, 150, 0)
      expect(Math.abs(motion.x)).toBeLessThan(1)
    }
  })

  test('di perangkat lambat pun sudah utuh lagi tiga detik setelah digulir', () => {
    for (const rate of [2, 5, 12, 60]) {
      const motion = createMarqueeMotion()
      motion.step(1 / rate, 900, PERIOD)
      for (let i = 0; i < rate * 3; i++) motion.step(1 / rate, 0, PERIOD)
      expect(Math.abs(motion.x), `${rate} frame per detik`).toBeLessThan(1)
    }
  })
})
