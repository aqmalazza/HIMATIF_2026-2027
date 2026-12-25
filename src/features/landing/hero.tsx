import Image from 'next/image'
import type { CSSProperties } from 'react'
import { ButtonLink } from '@/components/ui/button-link'
import type { Landing, Site } from '@/server/content'
import { LogoStage } from './logo-stage'

type HeroProps = {
  site: Site
  landing: Landing
  cabinetLogo: string | null
  showPrograms: boolean
}

/** Memecah kalimat supaya tiap kata bisa muncul bergantian. Pembaca layar tetap membaca utuh. */
function Words({ text, start = 0 }: { text: string; start?: number }) {
  return text.split(' ').flatMap((word, index) => [
    index > 0 && ' ',
    <span key={index} className="hero-kata" style={{ '--urutan': start + index } as CSSProperties}>
      {word}
    </span>,
  ])
}

export function Hero({ site, landing, cabinetLogo, showPrograms }: HeroProps) {
  return (
    <section
      id="beranda"
      className="di-atas-navy relative isolate flex min-h-[calc(100svh-var(--spacing-navbar))] overflow-hidden bg-navy text-white"
    >
      <div aria-hidden="true" className="hero-terang absolute inset-0 -z-20 bg-latar-lembut" />
      <div aria-hidden="true" className="hero-gelap absolute inset-0 -z-10 bg-navy">
        {landing.heroImage && (
          <Image
            src={landing.heroImage}
            alt=""
            fill
            sizes="100vw"
            className="object-cover opacity-15"
          />
        )}
      </div>

      <div className="hero-isi wadah flex flex-col items-center justify-center gap-5 py-6 text-center sm:gap-9 sm:py-10">
        <LogoStage logos={[site.logo, cabinetLogo]} />
        <div className="flex max-w-6xl flex-col items-center gap-3 sm:gap-5">
          <p className="text-xs font-semibold text-balance sm:text-base">
            <Words text={site.campus} />
          </p>
          <h1 className="text-[1.65rem] leading-[1.1] font-extrabold tracking-tight text-balance sm:text-4xl lg:text-5xl 2xl:text-6xl">
            <Words text={site.name} start={3} />
          </h1>
          <p className="max-w-2xl text-[0.9375rem] text-pretty sm:text-lg">
            <Words text={landing.heroSentence} start={8} />
          </p>
          <div className="hero-tombol flex flex-wrap justify-center gap-3 pt-1">
            <ButtonLink href="#tentang" variant="terang">
              Kenali Kami
            </ButtonLink>
            {showPrograms && (
              <ButtonLink href="#program-kerja" variant="garis">
                Lihat Program Kerja
              </ButtonLink>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
