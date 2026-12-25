import { Reveal } from '@/components/motion/reveal'
import { Card } from '@/components/ui/card'
import { ExternalLink } from '@/components/ui/external-link'
import { ImageBox } from '@/components/ui/image-box'
import { Section } from '@/components/ui/section'
import type { Officer } from '@/server/content'
import { initials } from './format'

function OfficerSummary({ officer }: { officer: Officer }) {
  return (
    <>
      {officer.photo ? (
        <ImageBox
          src={officer.photo}
          alt={`Foto ${officer.name}`}
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
          className="aspect-square"
        />
      ) : (
        <div
          aria-hidden="true"
          className="flex aspect-square items-center justify-center rounded-kartu bg-linear-to-b from-navy to-panel text-6xl font-light tracking-tight text-teks/80"
        >
          {initials(officer.name)}
        </div>
      )}
      <div className="pt-5">
        <h3 className="text-xl">{officer.name}</h3>
        <p className="text-teks-lembut">{officer.position}</p>
      </div>
    </>
  )
}

export function Officers({ officers }: { officers: Officer[] }) {
  return (
    <Section id="pengurus" title="Pengurus inti">
      <Reveal move="naik" target="ul > li">
        <ul className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {officers.map((officer) => {
            const { name, quote, instagram, linkedin } = officer
            const hasDetails = quote || instagram || linkedin
            return (
              <Card key={`${officer.order} ${name}`} className="">
                {hasDetails ? (
                  // <details> bisa dibuka dengan klik, ketuk, dan Enter tanpa JavaScript.
                  <details>
                    <summary className="cursor-pointer list-none">
                      <OfficerSummary officer={officer} />
                      <span className="tautan mt-3 inline-block text-sm text-teks-lembut">
                        Kutipan dan kontak
                      </span>
                    </summary>
                    <div className="space-y-3 pt-4 text-teks-lembut">
                      {quote && <blockquote>“{quote}”</blockquote>}
                      {instagram && (
                        <p>
                          <ExternalLink href={instagram}>
                            Instagram<span className="sr-only"> {name}</span>
                          </ExternalLink>
                        </p>
                      )}
                      {linkedin && (
                        <p>
                          <ExternalLink href={linkedin}>
                            LinkedIn<span className="sr-only"> {name}</span>
                          </ExternalLink>
                        </p>
                      )}
                    </div>
                  </details>
                ) : (
                  <OfficerSummary officer={officer} />
                )}
              </Card>
            )
          })}
        </ul>
      </Reveal>
    </Section>
  )
}
