import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { drawInk, type Ink } from './ink'
import { createMarqueeMotion } from './marquee-motion'

/** Teks melaju selama digulir lalu berhenti utuh, dan ditutup bilah satu per satu dari bawah. */
export function animateMarquee(ink: Ink) {
  const section = document.querySelector('[data-akhir-panggung]')
  const track = section?.querySelector<HTMLElement>('[data-berjalan]')
  const word = section?.querySelector<HTMLElement>('[data-tinta]')
  if (!section || !track || !word) return

  const motion = createMarqueeMotion()
  const place = gsap.quickSetter(track, 'x', 'px')
  let start = 0
  let last = scrollY
  let visible = false
  function fit() {
    place(0)
    drawInk(ink, word!)
    start = word!.parentElement!.getBoundingClientRect().left
    ink.left = start + motion.x
    place(motion.x)
  }
  function tick(_: number, milliseconds: number) {
    const scrolled = scrollY - last
    last = scrollY
    if (!visible) return
    place(motion.step(Math.min(milliseconds, 60) / 1000, scrolled, ink.width))
    ink.left = start + motion.x
  }

  const near = ScrollTrigger.create({
    trigger: section,
    onToggle: ({ isActive }) => (visible = isActive),
    onRefresh: fit,
  })
  visible = near.isActive
  fit()
  void document.fonts.ready.then(fit)
  gsap.ticker.add(tick)

  gsap.to('[data-bilah] > span', {
    scaleY: 1.02,
    ease: 'none',
    stagger: { each: 0.12, from: 'end' },
    scrollTrigger: { trigger: section, start: 'center 42%', end: 'bottom 38%', scrub: true },
  })
  return () => gsap.ticker.remove(tick)
}
