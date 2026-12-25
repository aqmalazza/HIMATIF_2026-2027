'use client'

import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(useGSAP, ScrollTrigger)

// Gerakan awal tiap jenis. Akhirnya selalu tampilan normal dari CSS.
const moves = {
  /** Muncul dari bawah, bergantian. */
  naik: { y: 40, opacity: 0, stagger: 0.12 },
  /** Dari kecil ke besar, seperti bilah logo: rancang, uji, rilis. */
  membesar: { scale: 0.85, y: 24, opacity: 0, stagger: 0.18 },
  /** Bergeser dari samping. */
  samping: { x: -48, opacity: 0, stagger: 0.12 },
} satisfies Record<string, gsap.TweenVars>

export type Move = keyof typeof moves

/** Menggerakkan isi `<Reveal>` sekali saat masuk layar. */
function reveal(element: HTMLElement) {
  // Yang sudah terlihat saat animasi siap dibiarkan, supaya tidak berkedip.
  if (element.getBoundingClientRect().top < window.innerHeight) return
  gsap.from(element.querySelectorAll(element.dataset.sasaran!), {
    ...moves[element.dataset.gerak as Move],
    duration: 0.7,
    ease: 'power3.out',
    clearProps: 'transform,opacity',
    scrollTrigger: { trigger: element, start: 'top 85%', once: true },
  })
}

/**
 * Saat halaman digulir, lapisan lengkung hero merenggang dan fotonya membesar perlahan.
 * Posisi awalnya sama dengan tampilan dari server, jadi tidak ada yang melompat saat dibuka.
 */
function stretchHero() {
  const trigger = document.querySelector('[data-latar-hero]')
  if (!trigger) return
  gsap
    .timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger, start: 0, end: 'bottom top', scrub: true },
    })
    .to('[data-lengkung="luar"]', { xPercent: -5 }, 0)
    .to('[data-lengkung="dalam"]', { xPercent: -2 }, 0)
    .to('[data-foto]', { scale: 1.12 }, 0)
}

export default function Animations() {
  useGSAP(() => {
    // "screen" membatalkan animasi saat halaman dicetak, supaya tidak ada isi yang hilang.
    gsap.matchMedia().add('screen and (prefers-reduced-motion: no-preference)', () => {
      stretchHero()
      document.querySelectorAll<HTMLElement>('[data-gerak]').forEach(reveal)
    })
  })
  return null
}
