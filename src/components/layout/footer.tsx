import type { ReactNode } from 'react'
import { ExternalLink } from '@/components/ui/external-link'
import { Logo } from '@/components/ui/logo'
import { whatsappUrl } from '@/components/ui/whatsapp-url'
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

/** Satu kelompok informasi di footer, dengan judul kecil di atasnya. */
function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="kaki-kelompok">
      <h2>{title}</h2>
      {children}
    </div>
  )
}

/**
 * Penutup halaman: ajakan menghubungi himpunan, informasi per kelompok, lalu nama raksasa yang
 * tersibak oleh kursor. Yang datanya kosong tidak tampil. Tampilannya di footer.css.
 */
export function Footer({ site, links, year }: FooterProps) {
  const { address, email, whatsapp, officeHours, mapsUrl } = site.contact
  const socials = Object.entries(socialNames).flatMap(([key, name]) => {
    const href = site.social[key as keyof Site['social']]
    return href ? [{ name, href }] : []
  })

  return (
    <footer className="kaki">
      {(whatsapp || email) && (
        <div className="kaki-ajakan wadah">
          <p>Ada yang ingin ditanyakan atau disampaikan?</p>
          <div>
            {whatsapp && (
              <ExternalLink href={whatsappUrl(whatsapp)} className="kaki-aksi">
                Chat admin di WhatsApp <span aria-hidden="true">→</span>
              </ExternalLink>
            )}
            {email && (
              <a href={`mailto:${email}`} className="kaki-aksi">
                Kirim email <span aria-hidden="true">→</span>
              </a>
            )}
          </div>
        </div>
      )}

      <div className="wadah">
        <div className="kaki-info">
          <div className="kaki-nama">
            <Logo src={site.logo} size={56} />
            <p>{site.name}</p>
          </div>

          {(address || officeHours) && (
            <Group title="Sekretariat">
              {address && <p>{address}</p>}
              {officeHours && <p>{officeHours}</p>}
              {mapsUrl && (
                <p>
                  <ExternalLink href={mapsUrl}>Lihat peta</ExternalLink>
                </p>
              )}
            </Group>
          )}

          {(whatsapp || email) && (
            <Group title="Kontak">
              <ul>
                {whatsapp && (
                  <li>
                    <ExternalLink href={whatsappUrl(whatsapp)}>{whatsapp}</ExternalLink>
                  </li>
                )}
                {email && (
                  <li>
                    <a href={`mailto:${email}`} className="tautan">
                      {email}
                    </a>
                  </li>
                )}
              </ul>
            </Group>
          )}

          {links.length > 0 && (
            <nav aria-labelledby="judul-tautan" className="kaki-kelompok">
              <h2 id="judul-tautan">Halaman</h2>
              <ul className="kaki-tautan">
                {links.map(({ id, label }) => (
                  <li key={id}>
                    <a href={`#${id}`}>{label}</a>
                  </li>
                ))}
              </ul>
            </nav>
          )}

          {socials.length > 0 && (
            <Group title="Media sosial">
              <ul>
                {socials.map(({ name, href }) => (
                  <li key={name}>
                    <ExternalLink href={href} className="">
                      {name}
                    </ExternalLink>
                  </li>
                ))}
              </ul>
            </Group>
          )}
        </div>
      </div>

      <StripedWord text={site.shortName.split(' ')[0]!} />
      <div className="kaki-akhir wadah">
        <p>
          © {year} {site.name}
        </p>
        <a href="#beranda">
          Kembali ke atas <span aria-hidden="true">↑</span>
        </a>
      </div>
    </footer>
  )
}
