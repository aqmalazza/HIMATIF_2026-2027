import Image from 'next/image'
import { ExternalLink } from '@/components/ui/external-link'
import type { Officer } from '@/server/content'
import { initials } from '../format'

function Face({ name, position, photo }: Officer) {
  return (
    <>
      <p className="kartu-label">{position}</p>
      <div className="kartu-wajah">
        {photo ? (
          <Image
            src={photo}
            alt={`Foto ${name}`}
            fill
            sizes="(min-width: 64rem) 20rem, 50vw"
            className="object-cover"
          />
        ) : (
          <span aria-hidden="true" className="kartu-lingkar">
            {initials(name)}
          </span>
        )}
      </div>
      <h4 className="kartu-nama">{name}</h4>
    </>
  )
}

/** Kartu satu pengurus harian. Jika ada kutipan atau media sosial, kartunya bisa dibuka. */
export function OfficerCard({ officer }: { officer: Officer }) {
  const { name, quote, instagram, linkedin } = officer
  const links = [
    { label: 'Instagram', href: instagram },
    { label: 'LinkedIn', href: linkedin },
  ]
  if (!quote && !instagram && !linkedin)
    return (
      <div className="kartu-pengurus">
        <Face {...officer} />
      </div>
    )

  return (
    // <details> bisa dibuka dengan klik, ketuk, dan Enter tanpa JavaScript.
    <details className="kartu-pengurus">
      <summary>
        <Face {...officer} />
        <span className="sr-only">Kutipan dan kontak</span>
        <span aria-hidden="true" className="kartu-tanda" />
      </summary>
      <div className="kartu-rincian">
        {quote && <blockquote>“{quote}”</blockquote>}
        <p className="flex flex-wrap gap-x-4">
          {links.map(
            ({ label, href }) =>
              href && (
                <ExternalLink key={label} href={href}>
                  {label}
                  <span className="sr-only"> {name}</span>
                </ExternalLink>
              ),
          )}
        </p>
      </div>
    </details>
  )
}
