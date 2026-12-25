import { Reveal } from '@/components/motion/reveal'
import { Card } from '@/components/ui/card'
import { ImageBox } from '@/components/ui/image-box'
import { Label } from '@/components/ui/label'
import { Section } from '@/components/ui/section'
import type { Program } from '@/server/content'

const statuses = {
  PLANNED: { label: 'Akan datang', color: 'bg-latar-lembut text-navy' },
  ONGOING: { label: 'Berjalan', color: 'bg-cyan text-navy' },
  DONE: { label: 'Selesai', color: 'bg-navy text-white' },
  CANCELLED: { label: 'Dibatalkan', color: 'bg-garis text-teks-lembut' },
} satisfies Record<Program['status'], { label: string; color: string }>

export function Programs({ programs }: { programs: Program[] }) {
  return (
    <Section id="program-kerja" title="Program kerja unggulan">
      <Reveal move="membesar" target="ul > li">
        <ul className="grid gap-6 md:grid-cols-3">
          {programs.map((program) => (
            <Card key={program.title}>
              <ImageBox
                src={program.image}
                alt={program.imageAlt}
                sizes="(min-width: 768px) 33vw, 100vw"
                className="aspect-video border-b border-garis"
              />
              <div className="flex flex-1 flex-col items-start gap-3 p-6">
                <Label className={statuses[program.status].color}>
                  {statuses[program.status].label}
                </Label>
                <h3 className="text-xl font-bold text-navy">{program.title}</h3>
                <p>{program.summary}</p>
                <p className="mt-auto pt-2 text-sm font-semibold text-teks-lembut">
                  {program.division}
                </p>
              </div>
            </Card>
          ))}
        </ul>
      </Reveal>
    </Section>
  )
}
