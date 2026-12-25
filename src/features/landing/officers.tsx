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
          className="flex aspect-square items-center justify-center bg-linear-to-br from-navy to-royal text-5xl font-extrabold text-white"
        >
          {initials(officer.name)}
        </div>
      )}
      <div className="p-6">
        <h3 className="text-xl font-bold text-navy">{officer.name}</h3>
        <p className="text-teks-lembut">{officer.position}</p>
      </div>
    </>
  )
}

export function Officers({ officers }: { officers: Officer[] }) {
  return (
    <Section id="pengurus" title="Pengurus inti">
      <Reveal move="naik" target="ul > li">
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {officers.map((officer) => {
            const { name, quote, instagram, linkedin } = officer
            const hasDetails = quote || instagram || linkedin
            return (
              <Card key={`${officer.order} ${name}`}>
                {hasDetails ? (
                  // <details> bisa dibuka dengan klik, ketuk, dan Enter tanpa JavaScript.
                  <details>
                    <summary className="cursor-pointer list-none">
                      <OfficerSummary officer={officer} />
                      <span className="block px-6 pb-6 text-sm font-semibold text-royal underline">
                        Kutipan dan kontak
                      </span>
                    </summary>
                    <div className="space-y-3 px-6 pb-6">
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
