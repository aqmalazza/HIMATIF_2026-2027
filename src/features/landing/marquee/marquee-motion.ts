import { approach } from '@/components/motion/math'

/** Laju tetapnya, juga saat halaman diam, dalam piksel per detik. */
const CRUISE = 90
/** Tambahan laju selama digulir: bagian dari kecepatan gulir. */
const PUSH = 0.55

/**
 * Gerak teks berjalan. Teksnya tidak pernah berhenti: melaju pelan saat halaman diam, dan makin laju
 * selama digulir. Arahnya mengikuti gulir terakhir, dan berbaliknya halus. `x` adalah geseran dari
 * posisi utuh, dalam piksel.
 */
export function createMarqueeMotion() {
  let speed = 0
  let heading = -1
  let cruise = -CRUISE
  const state = {
    x: 0,
    /** `scrolled` adalah jarak gulir sejak langkah sebelumnya, dan `period` lebar satu ulangan. */
    step(seconds: number, scrolled: number, period: number) {
      if (!seconds || !period) return state.x
      speed += (scrolled / seconds - speed) * approach(seconds, 9)
      if (Math.abs(speed) > 12) heading = -Math.sign(speed)
      cruise += (heading * CRUISE - cruise) * approach(seconds, 4)
      state.x += (cruise - speed * PUSH) * seconds
      // Digulung kembali, karena setiap ulangan tampak sama. Di perangkat lambat, satu langkah bisa
      // melewati beberapa ulangan sekaligus.
      state.x -= Math.round(state.x / period) * period
      return state.x
    },
  }
  return state
}
