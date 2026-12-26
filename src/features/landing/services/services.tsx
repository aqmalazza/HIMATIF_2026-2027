import { Reveal } from '@/components/motion/reveal'
import { RisingTitle } from '@/components/motion/rising-title'
import { ButtonLink } from '@/components/ui/button-link'
import { Label } from '@/components/ui/label'
import type { Landing } from '@/server/content'
import { ServicePreview } from './service-preview'

type ServicesProps = { services: Landing['services']; email: string | null }

/**
 * Layanan sebagai kartu yang memperagakan cara kerjanya. Peragaannya digambar CSS (services.css) dan
 * hanya berjalan selama section ini terlihat (services-animation.ts).
 */
export function Services({ services, email }: ServicesProps) {
  const open = services.some(({ href }) => href)

  return (
    <section id="layanan" aria-labelledby="judul-layanan" className="bidang layanan">
      <div className="wadah">
        <div className="layanan-kepala">
          <RisingTitle id="judul-layanan" text="Layanan" className="layanan-judul" />
          <p>Urusan yang {!open && 'nanti '}bisa diselesaikan mahasiswa langsung dari situs ini.</p>
        </div>
        <Reveal move="membesar" target=":scope > ul > li">
          <ul className="layanan-daftar">
            {services.map((service) => (
              <li key={service.title} className="layanan-kartu">
                <ServicePreview kind={service.preview} />
                <div className="layanan-teks">
                  <h3>
                    {service.href ? (
                      // Seluruh kartunya bisa diklik.
                      <a href={service.href} className="after:absolute after:inset-0">
                        {service.title}
                      </a>
                    ) : (
                      service.title
                    )}
                  </h3>
                  <p>{service.description}</p>
                  {!service.href && <Label>Segera hadir</Label>}
                </div>
              </li>
            ))}
          </ul>
        </Reveal>
        {email && (
          <div className="layanan-kontak">
            <p>Sementara ini, sampaikan langsung ke pengurus.</p>
            <ButtonLink href={`mailto:${email}`}>Hubungi kami</ButtonLink>
          </div>
        )}
      </div>
    </section>
  )
}
