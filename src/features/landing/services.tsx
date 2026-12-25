import { Reveal } from '@/components/motion/reveal'
import { ButtonLink } from '@/components/ui/button-link'
import { Card } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Section } from '@/components/ui/section'
import type { Landing } from '@/server/content'

type ServicesProps = { services: Landing['services']; email: string | null }

export function Services({ services, email }: ServicesProps) {
  return (
    <Section id="layanan" title="Layanan">
      <Reveal move="samping" target="ul > li">
        <ul className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((service) => (
            <Card key={service.title} className="items-start gap-3 border-t border-garis pt-6">
              <h3 className="text-xl">
                {service.href ? (
                  <a href={service.href} className="tautan">
                    {service.title}
                  </a>
                ) : (
                  service.title
                )}
              </h3>
              <p className="text-teks-lembut">{service.description}</p>
              {!service.href && (
                <span className="mt-auto pt-2">
                  <Label>Segera hadir</Label>
                </span>
              )}
            </Card>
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
