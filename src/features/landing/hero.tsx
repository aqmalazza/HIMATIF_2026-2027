import type { CSSProperties } from 'react'
import type { Profile, Site } from '@/server/content'
import { LogoStage } from './logo-stage/logo-stage'

type HeroProps = { site: Site; profile: Profile }

export function Hero({ site, profile }: HeroProps) {
  const { cabinetName, periodLabel, cabinetLogo } = profile
  const cabinet = [cabinetName, periodLabel && `Periode ${periodLabel}`].filter(Boolean).join(' ')
  const lines = [cabinet, site.headerName, site.campus].filter(Boolean)
  // Nomor urut kata, supaya tiap kata muncul bergantian dari baris pertama sampai terakhir.
  const firstWord = lines.map(
    (_, i) => lines.slice(0, i).join(' ').split(' ').filter(Boolean).length,
  )

  return (
    <section id="beranda" className="relative select-none">
      <div className="wadah flex h-[calc(100svh-var(--spacing-navbar))] min-h-[26rem] flex-col pt-6 pb-6 sm:pt-10">
        <h1 className="text-(length:--ukuran-hero) leading-[1.12]">
          {lines.map((line, i) => (
            <span key={line} className="block">
              {line.split(' ').flatMap((word, index) => [
                index > 0 && ' ',
                <span
                  key={index}
                  className="hero-kata"
                  style={{ '--urutan': firstWord[i]! + index } as CSSProperties}
                >
                  {word}
                </span>,
              ])}{' '}
            </span>
          ))}
        </h1>
        <LogoStage logo={site.logo} cabinetLogo={cabinetLogo} />
        <a
          href="#tentang"
          aria-label="Gulir ke Tentang"
          className="absolute bottom-6 flex size-11 items-center justify-center rounded-full border border-teks/40 transition-colors hover:border-teks"
        >
          <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="w-4">
            <path d="M8 2v12M3 9l5 5 5-5" stroke="currentColor" strokeWidth="1.25" />
          </svg>
        </a>
      </div>
    </section>
  )
}
