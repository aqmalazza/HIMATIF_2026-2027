import { Reveal } from '@/components/motion/reveal'
import { Card } from '@/components/ui/card'
import { ImageBox } from '@/components/ui/image-box'
import { Section } from '@/components/ui/section'
import type { Program } from '@/server/content'

const statuses = {
  PLANNED: { label: 'Akan datang', dot: 'border border-teks-lembut' },
  ONGOING: { label: 'Berjalan', dot: 'bg-cyan' },
  DONE: { label: 'Selesai', dot: 'bg-teks' },
  CANCELLED: { label: 'Dibatalkan', dot: 'bg-garis' },
} satisfies Record<Program['status'], { label: string; dot: string }>

export function Programs({ programs }: { programs: Program[] }) {
  return (
    <Section id="program-kerja" title="Program kerja unggulan">
      <Reveal move="membesar" target="ul > li">
        <ul className="grid gap-x-8 gap-y-12 md:grid-cols-3">
          {programs.map((program) => (
            <Card key={program.title} className="">
              <ImageBox
                src={program.image}
                alt={program.imageAlt}
                sizes="(min-width: 768px) 33vw, 100vw"
                className="aspect-[4/3]"
              />
              <div className="flex flex-1 flex-col gap-3 pt-6">
                <p className="flex items-center gap-2.5 text-sm text-teks-lembut">
                  <span className={`size-2 rounded-full ${statuses[program.status].dot}`} />
                  {statuses[program.status].label}
                </p>
                <h3 className="text-2xl">{program.title}</h3>
                <p className="text-teks-lembut">{program.summary}</p>
                <p className="mt-auto pt-2 text-sm text-teks-lembut">{program.division}</p>
              </div>
            </Card>
          ))}
        </ul>
      </Reveal>
    </Section>
  )
}
