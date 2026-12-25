import { ExternalLink } from '@/components/ui/external-link'
import { ImageBox } from '@/components/ui/image-box'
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
    <footer className="border-t border-garis bg-latar-lembut py-12">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 md:grid-cols-3">
        <div className="space-y-3">
          <ImageBox src={site.logo} alt="" sizes="64px" className="size-16 border border-garis" />
          <p className="font-bold">{site.name}</p>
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
      <p className="mx-auto mt-10 max-w-6xl px-4 text-sm text-teks-lembut">
        © {year} {site.name}
      </p>
    </footer>
  )
}
