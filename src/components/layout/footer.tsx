import { ExternalLink } from '@/components/ui/external-link'
import { Logo } from '@/components/ui/logo'
import type { SectionLink } from './section-link'
import { StripedWord } from './striped-word'
import type { Site } from '@/server/content'

const socialNames = {
  instagram: 'Instagram',
  tiktok: 'TikTok',
  youtube: 'YouTube',
  linkedin: 'LinkedIn',
  github: 'GitHub',
} satisfies Record<keyof Site['social'], string>

type FooterProps = { site: Site; links: SectionLink[]; year: string }

export function Footer({ site, links, year }: FooterProps) {
  const { address, email, officeHours, mapsUrl } = site.contact
  const socials = Object.entries(socialNames).flatMap(([key, name]) => {
    const href = site.social[key as keyof Site['social']]
    return href ? [{ name, href }] : []
  })

  return (
    <footer className="kaki">
      {email && (
        <div className="wadah">
          <a href={`mailto:${email}`} className="kaki-email">
            {email}
          </a>
        </div>
      )}
      <div className="wadah grid grid-cols-2 gap-10 md:grid-cols-[2fr_1fr_1fr]">
        <div className="col-span-2 max-w-md space-y-4 text-teks-lembut md:col-span-1">
          <Logo src={site.logo} size={72} />
          <p className="text-xl font-medium text-teks">{site.name}</p>
          {address && <p>{address}</p>}
          {mapsUrl && (
            <p>
              <ExternalLink href={mapsUrl}>Lihat peta</ExternalLink>
            </p>
          )}
          {officeHours && <p>Jam sekretariat: {officeHours}</p>}
        </div>

        {links.length > 0 && (
          <nav aria-label="Tautan section">
            <ul className="space-y-2">
              {links.map(({ id, label }) => (
                <li key={id}>
                  <a href={`#${id}`} className="tautan">
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}

        {socials.length > 0 && (
          <ul aria-label="Media sosial" className="space-y-2">
            {socials.map(({ name, href }) => (
              <li key={name}>
                <ExternalLink href={href}>{name}</ExternalLink>
              </li>
            ))}
          </ul>
        )}
      </div>
      <StripedWord text={site.shortName.split(' ')[0]!} />
      <p className="wadah py-8 text-sm text-teks-lembut">
        © {year} {site.name}
      </p>
    </footer>
  )
}
