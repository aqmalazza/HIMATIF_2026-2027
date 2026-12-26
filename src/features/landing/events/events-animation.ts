import gsap from 'gsap'

/** Kalender menyala dari hari ini ke segala arah, lalu daftar kegiatannya naik satu per satu. */
export function animateEvents() {
  const section = document.getElementById('kegiatan')
  if (!section) return

  gsap.from(section.querySelectorAll('[data-agenda]'), {
    opacity: 0,
    y: 48,
    duration: 0.9,
    ease: 'power3.out',
    stagger: 0.12,
    clearProps: 'opacity,transform',
    scrollTrigger: { trigger: '.agenda', start: 'top 78%', once: true },
  })

  const days = [...section.querySelectorAll<HTMLElement>('[data-hari]')]
  const today = days.findIndex((day) => day.ariaCurrent === 'date')
  const steps = (index: number) =>
    Math.hypot((index % 7) - (today % 7), Math.floor(index / 7) - Math.floor(today / 7))
  gsap.from(days, {
    opacity: 0,
    scale: 0.6,
    duration: 0.55,
    ease: 'back.out(1.6)',
    delay: (index) => steps(index) * 0.07,
    clearProps: 'opacity,transform',
    scrollTrigger: { trigger: '.kalender', start: 'top 72%', once: true },
  })

  gsap.from(section.querySelectorAll('.agenda-baris'), {
    opacity: 0,
    y: 56,
    duration: 0.8,
    ease: 'power3.out',
    stagger: 0.12,
    clearProps: 'opacity,transform',
    scrollTrigger: { trigger: '.agenda-daftar', start: 'top 85%', once: true },
  })
}
