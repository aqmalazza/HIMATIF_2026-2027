import { Reveal } from '@/components/motion/reveal'
import { ButtonLink } from '@/components/ui/button-link'
import { Label } from '@/components/ui/label'
import { Section } from '@/components/ui/section'
import type { Landing } from '@/server/content'
import { twoDigits } from '../format'

type ServicesProps = { services: Landing['services']; email: string | null }

/** Daftar layanan sebagai baris-baris besar. Tampilannya di services.css. */
export function Services({ services, email }: ServicesProps) {
  return (
    <Section id="layanan" title="Layanan">
      <Reveal move="samping" target="ul > li">
        <ul>
          {services.map((service, index) => (
            <li key={service.title} className="layanan-baris sapuan">
              <span aria-hidden="true" className="layanan-nomor">
                {twoDigits(index + 1)}
              </span>
              <h3>
                {service.href ? (
                  // Seluruh barisnya bisa diklik.
                  <a href={service.href} className="after:absolute after:inset-0">
                    {service.title}
                  </a>
                ) : (
                  service.title
                )}
              </h3>
              <p>{service.description}</p>
              {!service.href && <Label>Segera hadir</Label>}
            </li>
          ))}
        </ul>
      </Reveal>
      {email && (
        <div className="mt-14">
          <ButtonLink href={`mailto:${email}`}>Hubungi kami</ButtonLink>
        </div>
      )}
    </Section>
  )
}
