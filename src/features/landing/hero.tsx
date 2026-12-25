import Image from 'next/image'
import { ButtonLink } from '@/components/ui/button-link'
import type { Landing, Site } from '@/server/content'

type HeroProps = { site: Site; landing: Landing; showPrograms: boolean }

export function Hero({ site, landing, showPrograms }: HeroProps) {
  return (
    <section id="beranda" className="relative isolate overflow-hidden">
      {landing.heroImage && (
        <>
          <Image
            src={landing.heroImage}
            alt=""
            fill
            preload
            sizes="100vw"
            className="-z-20 object-cover"
          />
          {/* Lapisan supaya teks tetap terbaca di atas gambar. */}
          <div className="absolute inset-0 -z-10 bg-latar/85" />
        </>
      )}
      <div className="mx-auto max-w-6xl space-y-4 px-4 py-10 sm:space-y-6 sm:py-24">
        <p className="text-teks-lembut">{site.campus}</p>
        <h1 className="text-3xl font-bold sm:text-5xl">{site.name}</h1>
        <p className="max-w-2xl text-lg">{landing.heroSentence}</p>
        <div className="flex flex-wrap gap-3">
          <ButtonLink href="#tentang">Kenali Kami</ButtonLink>
          {showPrograms && (
            <ButtonLink href="#program-kerja" secondary>
              Lihat Program Kerja
            </ButtonLink>
          )}
        </div>
      </div>
    </section>
  )
}
