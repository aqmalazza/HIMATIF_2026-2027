import { approach, clamp } from '@/components/motion/math'

/** Laju dasar selama halaman digulir, dalam piksel per detik. */
const CRUISE = 90
/** Tambahan laju: bagian dari kecepatan gulir. */
const PUSH = 0.55

/**
 * Gerak teks berjalan. Selama digulir teksnya melaju searah gulir, makin cepat digulir makin laju.
 * Begitu gulirnya berhenti, teksnya meluncur ke posisi utuh terdekat, jadi tidak pernah berhenti
 * dalam keadaan terpotong. `x` adalah geseran dari posisi utuh, dalam piksel.
 */
export function createMarqueeMotion() {
  let speed = 0
  const state = {
    x: 0,
    /** `scrolled` adalah jarak gulir sejak langkah sebelumnya, dan `period` lebar satu ulangan. */
    step(seconds: number, scrolled: number, period: number) {
      if (!seconds || !period) return state.x
      speed += (scrolled / seconds - speed) * approach(seconds, 9)
      const moving = clamp((Math.abs(speed) - 12) / 120)
      const run = -(Math.sign(speed) * CRUISE + speed * PUSH) * seconds
      const rest = Math.round(state.x / period) * period
      state.x += run * moving + (rest - state.x) * approach(seconds, 5) * (1 - moving)
      // Digulung kembali, karena setiap ulangan tampak sama. Di perangkat lambat, satu langkah bisa
      // melewati beberapa ulangan sekaligus.
      state.x -= Math.round(state.x / period) * period
      return state.x
    },
  }
  return state
}
