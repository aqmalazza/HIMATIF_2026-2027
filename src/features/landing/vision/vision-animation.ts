import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { clamp } from '@/components/motion/math'
import { startVisionStage } from './vision-stage'

/** Posisi baca di antara langkah: 0 saat langkah pertama di tengah layar, 1 saat yang kedua. */
export function readingPlace(centers: number[], middle: number) {
  const next = centers.findIndex((center) => center > middle)
  if (next === 0) return 0
  if (next < 0) return centers.length - 1
  const from = centers[next - 1]!
  return next - 1 + (middle - from) / (centers[next]! - from)
}

/** Judulnya naik kata demi kata, lalu teks tiap langkah menyala dan bendanya berganti. */
export function animateVision() {
  const section = document.getElementById('visi-misi')
  const canvas = section?.querySelector<HTMLCanvasElement>('[data-benda]')
  const panel = section?.querySelector<HTMLElement>('[data-panel]')
  if (!section || !canvas || !panel) return
  const steps = [...section.querySelectorAll<HTMLElement>('[data-langkah]')]

  gsap.from(section.querySelectorAll('[data-kata]'), {
    yPercent: 115,
    rotate: 5,
    transformOrigin: '0% 100%',
    duration: 1.1,
    ease: 'power4.out',
    stagger: 0.09,
    clearProps: 'transform',
    scrollTrigger: { trigger: section.querySelector('h2'), start: 'top 85%', once: true },
  })

  for (const step of steps) {
    const scrub = { trigger: step, scrub: 0.3 }
    gsap.fromTo(
      step.querySelector('[data-baca]'),
      { '--baca': 0 },
      {
        '--baca': 1,
        ease: 'none',
        scrollTrigger: { ...scrub, start: 'top 48%', end: 'top -8%' },
      },
    )
    gsap.fromTo(
      step.firstElementChild,
      { '--lewat': 0 },
      {
        '--lewat': 1,
        ease: 'none',
        scrollTrigger: { ...scrub, scrub: true, start: 'bottom 88%', end: 'bottom 66%' },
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
    const active = Math.round(now)
    panel.style.setProperty('--langkah', String(active))
    panel.style.setProperty('--maju', clamp((now + 0.5) / steps.length).toFixed(3))
    icons.forEach((icon, index) => (icon.style.opacity = index === active ? '1' : '0'))
  }
  mark()
  ScrollTrigger.create({ trigger: section, onUpdate: mark, onRefresh: mark })

  return startVisionStage(canvas, place)
}
