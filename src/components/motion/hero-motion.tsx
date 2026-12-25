'use client'

import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useRef, type ReactNode } from 'react'

gsap.registerPlugin(useGSAP, ScrollTrigger)

/**
 * Saat halaman digulir, lapisan lengkung merenggang dan foto membesar perlahan.
 * Posisi awalnya sama dengan tampilan dari server, jadi tidak ada yang melompat saat dibuka.
 */
export function HeroMotion({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const media = gsap.matchMedia()
      media.add('screen and (prefers-reduced-motion: no-preference)', () => {
        gsap
          .timeline({
            defaults: { ease: 'none' },
            scrollTrigger: { trigger: root.current, start: 0, end: 'bottom top', scrub: true },
          })
          .to('[data-lengkung="luar"]', { xPercent: -5 }, 0)
          .to('[data-lengkung="dalam"]', { xPercent: -2 }, 0)
          .to('[data-foto]', { scale: 1.12 }, 0)
      })
    },
    { scope: root },
  )

  return (
    <div ref={root} aria-hidden="true" className="absolute inset-0 -z-10">
      {children}
    </div>
  )
}
