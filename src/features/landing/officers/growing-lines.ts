import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { clamp } from '@/components/motion/math'

/** Bagian tinggi layar tempat ujung atas garis mulai tumbuh, dan tempat ujung bawahnya selesai. */
const START = 0.88
const END = 0.62

/** Panjang garis (0 sampai 1) di posisi gulir `scroll`. `top` diukur dari atas halaman. */
export function growth(line: { top: number; height: number }, scroll: number, screen: number) {
  return clamp((scroll - line.top + START * screen) / (line.height + (START - END) * screen))
}

/**
 * Menumbuhkan garis pohon mengikuti gulir. Garisnya puluhan, jadi letaknya dibaca sekaligus dan
 * satu pemicu menggerakkan semuanya.
 */
export function growLines(section: HTMLElement, lines: HTMLElement[]) {
  let places: { top: number; height: number }[] = []
  let shown: number[] = []

  function grow() {
    const now = places.map((place) => growth(place, scrollY, innerHeight))
    now.forEach((value, index) => {
      if (value !== shown[index]) lines[index]!.style.setProperty('--tumbuh', value.toFixed(3))
    })
    shown = now
  }
  function measure() {
    // offsetHeight tidak terpengaruh garis yang sedang memendek.
    places = lines.map((line) => ({
      top: line.getBoundingClientRect().top + scrollY,
      height: line.offsetHeight,
    }))
    grow()
  }

  measure()
  ScrollTrigger.create({ trigger: section, onUpdate: grow, onRefresh: measure })
}
