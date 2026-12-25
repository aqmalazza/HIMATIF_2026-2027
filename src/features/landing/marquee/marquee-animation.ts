import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

/** Teks berjalan ikut melaju saat halaman digulir cepat, lalu ditutup bilah satu per satu. */
export function animateMarquee() {
  const text = document.querySelector('[data-berjalan]')
  if (!text) return
  const speed = { value: 1 }
  const apply = () => text.getAnimations().forEach((run) => run.updatePlaybackRate(speed.value))
  const trigger = text.parentElement
  ScrollTrigger.create({
    trigger,
    start: 'top bottom',
    end: 'bottom top',
    onUpdate: (self) => {
      const boost = gsap.utils.clamp(-6, 6, self.getVelocity() / 350)
      speed.value = 1 + boost
      apply()
      gsap.to(speed, { value: 1, duration: 1.2, overwrite: true, onUpdate: apply })
    },
  })
  gsap.to('[data-bilah] > span', {
    scaleY: 1.02,
    ease: 'none',
    stagger: { each: 0.12, from: 'end' },
    scrollTrigger: { trigger, start: 'center 42%', end: 'bottom 38%', scrub: true },
  })
}
