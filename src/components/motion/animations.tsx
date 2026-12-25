'use client'

import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { openStage, prepareLogos, startLogoStage } from '@/features/landing/logo-stage/engine'
import { startTerminal } from '@/features/landing/logo-stage/terminal'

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

/** Teks Tentang menyala huruf demi huruf, dan garis di bawahnya memanjang, mengikuti gulir. */
function lightUpAbout() {
  gsap.fromTo(
    '[data-menyala]',
    { '--baca': 0 },
    {
      '--baca': 1,
      ease: 'none',
      scrollTrigger: { trigger: '[data-menyala]', start: 'top 85%', end: 'bottom 45%', scrub: 0.4 },
    },
  )
  gsap.fromTo(
    '[data-garis]',
    { '--panjang': 0 },
    {
      '--panjang': 1,
      ease: 'none',
      scrollTrigger: { trigger: '[data-garis]', start: 'top 95%', end: 'top 50%', scrub: 0.4 },
    },
  )
}

/** Teks berjalan ikut melaju saat halaman digulir cepat, lalu ditutup bilah satu per satu. */
function driveMarquee() {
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

/**
 * Mengerjakan persiapan satu per satu saat peramban senggang, supaya pembukaan halaman tidak
 * tersendat. Panggung logo menunggu halaman selesai dimuat; sebelum itu logonya gambar diam.
 */
function runWhenIdle(context: gsap.Context, jobs: (() => unknown)[]) {
  let cancelled = false
  const later = (run: () => void) => {
    // Safari belum punya requestIdleCallback.
    if ('requestIdleCallback' in window) requestIdleCallback(run, { timeout: 800 })
    else setTimeout(run, 50)
  }
  const next = () => {
    const job = cancelled ? undefined : jobs.shift()
    if (!job) return
    context.add(job)
    later(next)
  }
  if (document.readyState === 'complete') later(next)
  else window.addEventListener('load', () => later(next), { once: true })
  return () => {
    cancelled = true
  }
}

export default function Animations() {
  useGSAP(() => {
    // "screen" membatalkan animasi saat halaman dicetak, supaya tidak ada isi yang hilang.
    gsap
      .matchMedia()
      .add('screen and (prefers-reduced-motion: no-preference)', (context) =>
        runWhenIdle(context, [
          lightUpAbout,
          driveMarquee,
          () => document.querySelectorAll<HTMLElement>('[data-gerak]').forEach(reveal),
          () => openStage() && prepareLogos(),
          () => openStage() && startLogoStage(startTerminal(prepareLogos().bodyCount)),
        ]),
      )
  })
  return null
}
