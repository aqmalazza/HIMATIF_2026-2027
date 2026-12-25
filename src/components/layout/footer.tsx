import { ExternalLink } from '@/components/ui/external-link'
import { Logo } from '@/components/ui/logo'
import type { SectionLink } from '@/features/landing/sections'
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
    <footer className="di-atas-navy bg-navy py-16 text-white">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 md:grid-cols-[2fr_1fr_1fr]">
        <div className="max-w-md space-y-4">
          <Logo src={site.logo} size={72} />
          <p className="text-xl font-bold">{site.name}</p>
          {address && <p>{address}</p>}
          {mapsUrl && (
            <p>
              <ExternalLink href={mapsUrl}>Lihat peta</ExternalLink>
            </p>
          )}
          {email && (
            <p>
              <a href={`mailto:${email}`} className="underline">
                {email}
              </a>
            </p>
          )}
          {officeHours && <p>Jam sekretariat: {officeHours}</p>}
        </div>

        {links.length > 0 && (
          <nav aria-label="Tautan section">
            <ul className="space-y-2">
              {links.map(({ id, label }) => (
                <li key={id}>
                  <a href={`#${id}`} className="underline">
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
      <p className="mx-auto mt-12 max-w-6xl px-4 text-sm text-white/80">
        © {year} {site.name}
      </p>
    </footer>
  )
}
