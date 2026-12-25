import type { CSSProperties } from 'react'
import type { Profile, Site } from '@/server/content'
import { LogoStage } from './logo-stage/logo-stage'

type HeroProps = { site: Site; profile: Profile }

/** Lambang yang tampil sekejap sebelum huruf aslinya, seperti teks yang sedang diuraikan. */
const CODE = '01<>/{}[]#$%=+*;'

export function Hero({ site, profile }: HeroProps) {
  const { cabinetName, periodLabel, cabinetLogo } = profile
  const cabinet = [cabinetName, periodLabel && `Periode ${periodLabel}`].filter(Boolean).join(' ')
  const lines = [cabinet, site.headerName, site.campus].filter(Boolean)

  return (
    <section id="beranda" className="relative select-none">
      <div className="wadah flex h-[calc(100svh-var(--spacing-navbar))] min-h-72 flex-col pb-[clamp(1.75rem,5svh,3.5rem)]">
        <p aria-hidden="true" className="terminal">
          <span className="text-aksen">himatif@uninus</span>:~${' '}
          <span data-perintah>./pasang.sh himatif.svg kabinet.svg</span>
          <span className="kursor" />
          <br />
          <span data-keluaran>[################] selesai</span>
        </p>
        <LogoStage logo={site.logo} cabinetLogo={cabinetLogo} />
        <h1 aria-label={lines.join(', ')} className="judul-hero">
          {lines.map((line, i) => (
            <span key={line} aria-hidden="true" className="baris-hero">
              {[...line].map((letter, index) => (
                <span
                  key={index}
                  className="huruf-hero"
                  data-kode={letter === ' ' ? '' : CODE[(index * 7 + i * 5) % CODE.length]}
                  style={{ '--urutan': index + i * 9 } as CSSProperties}
                >
                  {letter}
                </span>
              ))}
              {i === lines.length - 1 && <span className="kursor" />}
            </span>
          ))}
        </h1>
      </div>
    </section>
  )
}
