import type { ReactNode } from 'react'
import { ExternalLink } from '@/components/ui/external-link'
import type { Officer, Person } from '@/server/content'
import { Portrait } from './portrait'

type LeaderCardProps = { person: Person; position: string; children?: ReactNode }

/** Isi kartu pemimpin: jabatan, foto, dan nama. Dipakai pengurus harian dan kepala departement. */
export function LeaderFace({ person, position }: LeaderCardProps) {
  return (
    <>
      <p className="kartu-label">{position}</p>
      <Portrait {...person} sizes="(min-width: 48rem) 18rem, 60vw" />
      <h4 className="kartu-nama">{person.name}</h4>
    </>
  )
}

/** Kartu satu pengurus harian. Jika ada kutipan atau media sosial, kartunya bisa dibuka. */
export function OfficerCard({ officer }: { officer: Officer }) {
  const { name, photo, position, quote, instagram, linkedin } = officer
  const face = <LeaderFace person={{ name, photo }} position={position} />
  const links = [
    { label: 'Instagram', href: instagram },
    { label: 'LinkedIn', href: linkedin },
  ]
  if (!quote && !instagram && !linkedin) return <div className="kartu-pengurus">{face}</div>

  return (
    // <details> bisa dibuka dengan klik, ketuk, dan Enter tanpa JavaScript.
    <details className="kartu-pengurus">
      <summary>
        {face}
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
