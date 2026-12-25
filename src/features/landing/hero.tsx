import Image from 'next/image'
import { HeroMotion } from '@/components/motion/hero-motion'
import { ButtonLink } from '@/components/ui/button-link'
import type { Landing, Site } from '@/server/content'

type HeroProps = { site: Site; landing: Landing; showPrograms: boolean }

export function Hero({ site, landing, showPrograms }: HeroProps) {
  return (
    <section
      id="beranda"
      className="di-atas-navy relative isolate overflow-hidden bg-navy text-white"
    >
      {landing.heroImage && (
        <HeroMotion>
          {/* Dua lengkung di belakang foto mengikuti bentuk berlapis di logo kabinet. */}
          <div
            data-lengkung="luar"
            className="absolute inset-0 hidden bg-royal lg:block lg:[clip-path:ellipse(56%_112%_at_100%_42%)]"
          />
          <div
            data-lengkung="dalam"
            className="absolute inset-0 hidden bg-cyan lg:block lg:[clip-path:ellipse(53%_106%_at_100%_46%)]"
          />
          <div className="absolute inset-0 lg:[clip-path:ellipse(50%_100%_at_100%_50%)]">
            <div data-foto className="absolute inset-0 lg:left-1/2">
              <Image
                src={landing.heroImage}
                alt=""
                fill
                preload
                fetchPriority="high"
                sizes="(min-width: 1024px) 75vw, 50vw"
                className="object-cover"
              />
            </div>
            {/* Di layar kecil teks berada di atas foto, jadi foto digelapkan. */}
            <div className="absolute inset-0 bg-navy/80 lg:hidden" />
          </div>
        </HeroMotion>
      )}
      <div className="mx-auto flex max-w-6xl flex-col justify-center px-4 py-10 sm:py-20 lg:min-h-[38rem]">
        <div className="space-y-4 sm:space-y-6 lg:max-w-[26rem] xl:max-w-[29rem]">
          <p className="text-sm font-semibold text-cyan sm:text-base">{site.campus}</p>
          <h1 className="text-[1.7rem] leading-tight font-extrabold text-balance sm:text-4xl xl:text-[2.75rem]">
            {site.name}
          </h1>
          <p className="max-w-xl text-white/90 sm:text-lg">{landing.heroSentence}</p>
          <div className="flex flex-wrap gap-3 pt-1">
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
