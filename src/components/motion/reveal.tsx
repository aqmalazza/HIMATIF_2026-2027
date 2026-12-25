'use client'

import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useRef, type ReactNode } from 'react'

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

type RevealProps = {
  children: ReactNode
  move?: keyof typeof moves
  /** Bagian yang bergerak. Bawaannya semua anak langsung. */
  target?: string
  className?: string
}

/**
 * Menggerakkan isi sekali saat masuk layar. Tanpa JavaScript, atau jika pengguna memilih
 * gerakan minimal, isi langsung tampil tanpa animasi.
 */
export function Reveal({ children, move = 'naik', target = ':scope > *', className }: RevealProps) {
  const root = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const element = root.current
      if (!element) return
      const media = gsap.matchMedia()
      // "screen" membatalkan animasi saat halaman dicetak, supaya tidak ada isi yang hilang.
      media.add('screen and (prefers-reduced-motion: no-preference)', () => {
        // Yang sudah terlihat saat halaman dibuka dibiarkan, supaya tidak berkedip.
        if (element.getBoundingClientRect().top < window.innerHeight) return
        gsap.from(element.querySelectorAll(target), {
          ...moves[move],
          duration: 0.7,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: { trigger: element, start: 'top 85%', once: true },
        })
      })
    },
    { scope: root },
  )

  return (
    <div ref={root} className={className}>
      {children}
    </div>
  )
}
