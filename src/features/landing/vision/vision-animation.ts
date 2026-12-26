import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { clamp } from '@/components/motion/math'
import { shownStep, startVisionStage } from './vision-stage'

/**
 * Posisi baca: 0 selama teks pertama dibaca, lalu bertambah satu setiap teks berikutnya sampai di
 * tempat bacanya. Di antaranya, angkanya mengikuti perjalanan teks itu dari tepi bawah layar.
 */
export const readingPlace = (tops: number[], rests: number[], screen: number) =>
  tops
    .slice(1)
    .reduce((sum, top, index) => sum + clamp((screen - top) / (screen - rests[index + 1]!)), 0)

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

  const texts = steps.map((step) => step.firstElementChild as HTMLElement)
  let rests: number[] = []
  /** Tempat baca tiap teks: di laptop di tengah layar, di HP tertahan di bawah bendanya. */
  function measure() {
    rests = texts.map((text) => {
      const { position, top } = getComputedStyle(text)
      return position === 'sticky' ? parseFloat(top) : (innerHeight - text.offsetHeight) / 2
    })
  }
  const place = () =>
    readingPlace(
      texts.map((text) => text.getBoundingClientRect().top),
      rests,
      innerHeight,
    )
  const icons = section.querySelectorAll<HTMLElement>('.visi-lambang')
  let active = -1
  const show = (now: number) => {
    if (active === shownStep(now)) return
    active = shownStep(now)
    panel.style.setProperty('--langkah', String(active))
    icons.forEach((icon, index) => (icon.style.opacity = index === active ? '1' : '0'))
  }
  const mark = () => {
    const now = place()
    panel.style.setProperty('--maju', clamp((now + 1) / steps.length).toFixed(3))
    // Selama bendanya digambar, labelnya menunggu benda itu, bukan mendahuluinya.
    if (!canvas.hasAttribute('data-siap')) show(now)
  }
  const refresh = () => {
    measure()
    mark()
  }
  refresh()
  ScrollTrigger.create({ trigger: section, onUpdate: mark, onRefresh: refresh })

  return startVisionStage(canvas, place, show)
}
