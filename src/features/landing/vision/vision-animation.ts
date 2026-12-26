import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { clamp } from '@/components/motion/math'
import { shownStep, startVisionStage } from './vision-stage'

/** Posisi baca di antara langkah: 0 saat langkah pertama di tengah layar, 1 saat yang kedua. */
export function readingPlace(centers: number[], middle: number) {
  const next = centers.findIndex((center) => center > middle)
  if (next === 0) return 0
  if (next < 0) return centers.length - 1
  const from = centers[next - 1]!
  return next - 1 + (middle - from) / (centers[next]! - from)
}

/** Teks tiap langkah menyala saat dibaca, dan benda di sampingnya berganti. */
export function animateVision() {
  const section = document.getElementById('visi-misi')
  const canvas = section?.querySelector<HTMLCanvasElement>('[data-benda]')
  const panel = section?.querySelector<HTMLElement>('[data-panel]')
  if (!section || !canvas || !panel) return
  const steps = [...section.querySelectorAll<HTMLElement>('[data-langkah]')]

  for (const step of steps) {
    const scrub = { trigger: step, scrub: 0.3 }
    gsap.fromTo(
      step.querySelector('[data-baca]'),
      { '--baca': 0 },
      {
        '--baca': 1,
        ease: 'none',
        scrollTrigger: { ...scrub, start: 'top 52%', end: 'top 4%' },
      },
    )
    gsap.fromTo(
      step.firstElementChild,
      { '--lewat': 0 },
      {
        '--lewat': 1,
        ease: 'none',
        scrollTrigger: { ...scrub, scrub: true, start: 'bottom 98%', end: 'bottom 78%' },
      },
    )
  }

  const place = () =>
    readingPlace(
      steps.map((step) => {
        const { top, height } = step.getBoundingClientRect()
        return top + height / 2
      }),
      innerHeight / 2,
    )
  const icons = section.querySelectorAll<HTMLElement>('.visi-lambang')
  const mark = () => {
    const now = place()
    const active = shownStep(now)
    panel.style.setProperty('--langkah', String(active))
    panel.style.setProperty('--maju', clamp((now + 1) / steps.length).toFixed(3))
    icons.forEach((icon, index) => (icon.style.opacity = index === active ? '1' : '0'))
  }
  mark()
  ScrollTrigger.create({ trigger: section, onUpdate: mark, onRefresh: mark })

  return startVisionStage(canvas, place)
}
