import gsap from 'gsap'
import { clamp } from '@/components/motion/math'
import { twoDigits } from '../format'

/** Sama dengan syarat di programs.css. Di layar yang pendek, programnya tampil sebagai kisi biasa. */
const TALL = '(height >= 32rem)'

/** Menggeser jalur program mengikuti gulir, dan membuka gambarnya dari garis tipis di tengah. */
export function animatePrograms() {
  const section = document.getElementById('program-kerja')
  const screen = section?.querySelector<HTMLElement>('[data-layar]')
  const track = section?.querySelector<HTMLElement>('[data-jalur]')
  if (!section || !screen || !track) return
  const cards = [...section.querySelectorAll<HTMLElement>('[data-program]')]

  gsap.from(section.querySelectorAll('[data-kata]'), {
    yPercent: 110,
    duration: 1.1,
    ease: 'power4.out',
    stagger: 0.12,
    clearProps: 'transform',
    scrollTrigger: { trigger: section, start: 'top 55%', once: true },
  })

  gsap.matchMedia().add(TALL, () => {
    const bar = section.querySelector<HTMLElement>('.program-maju')!
    const number = section.querySelector('[data-nomor]')!
    const distance = () => track.scrollWidth - screen.clientWidth
    const slide = gsap.to(track, {
      x: () => -distance(),
      ease: 'none',
      scrollTrigger: {
        trigger: section,
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
        invalidateOnRefresh: true,
        onUpdate({ progress }) {
          bar.style.setProperty('--maju', progress.toFixed(4))
          // Nomor kartu yang sedang melewati tengah layar.
          const middle = progress * distance() + screen.clientWidth / 2
          const passed = cards.filter((card) => card.offsetLeft < middle).length
          number.textContent = twoDigits(clamp(passed, 1, cards.length))
        },
      },
    })

    for (const card of cards) {
      const move = { trigger: card, containerAnimation: slide, scrub: true }
      gsap.fromTo(
        card.querySelector('.program-gambar'),
        { '--buka': 0 },
        {
          '--buka': 1,
          ease: 'power1.out',
          scrollTrigger: { ...move, start: 'left 104%', end: 'left 58%' },
        },
      )
      gsap.fromTo(
        card.querySelector('[data-teks]'),
        { y: 70, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          ease: 'power1.out',
          scrollTrigger: { ...move, start: 'left 96%', end: 'left 62%' },
        },
      )
    }

    // Tautan di ujung jalur dibawa ke layar saat dipilih dengan tombol Tab.
    const showEnd = ({ target }: FocusEvent) => {
      if ((target as Element).matches(':focus-visible'))
        window.scrollTo({ top: slide.scrollTrigger!.end, behavior: 'instant' })
    }
    track.addEventListener('focusin', showEnd)
    return () => track.removeEventListener('focusin', showEnd)
  })
}
