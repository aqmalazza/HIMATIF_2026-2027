import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'

/**
 * Gulir halus dengan roda mouse dan touchpad. Angkanya sama dengan referensi trionn.com. Layar
 * sentuh tetap memakai gulir bawaan, karena sudah halus.
 */
export function startSmoothScroll() {
  const lenis = new Lenis({
    duration: 1.05,
    easing: (t) => 1 - (1 - t) ** 3,
    wheelMultiplier: 0.85,
    // Tautan menu ikut bergulir halus.
    anchors: true,
    // Isi menu HP digulir sendiri tanpa menggeser halaman di belakangnya.
    prevent: (node) => node.nodeName === 'DIALOG',
  })
  lenis.on('scroll', ScrollTrigger.update)
  // Satu penggerak untuk gulir dan animasi, supaya keduanya bergerak di frame yang sama.
  const tick = (seconds: number) => lenis.raf(seconds * 1000)
  gsap.ticker.add(tick)
  gsap.ticker.lagSmoothing(0)
  return () => {
    gsap.ticker.remove(tick)
    lenis.destroy()
  }
}
