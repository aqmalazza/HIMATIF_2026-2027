import { Card } from '@/components/ui/card'
import { ImageBox } from '@/components/ui/image-box'
import { Label } from '@/components/ui/label'
import { Section } from '@/components/ui/section'
import type { Program } from '@/server/content'

const statusLabels = {
  PLANNED: 'Akan datang',
  ONGOING: 'Berjalan',
  DONE: 'Selesai',
  CANCELLED: 'Dibatalkan',
} satisfies Record<Program['status'], string>

export function Programs({ programs }: { programs: Program[] }) {
  return (
    <Section id="program-kerja" title="Program kerja unggulan">
      <ul className="grid gap-6 md:grid-cols-3">
        {programs.map((program) => (
          <Card key={program.title}>
            <ImageBox
              src={program.image}
              alt={program.imageAlt}
              sizes="(min-width: 768px) 33vw, 100vw"
              className="aspect-video"
            />
            <div className="space-y-3 p-4">
              <Label>{statusLabels[program.status]}</Label>
              <h3 className="text-lg font-bold">{program.title}</h3>
              <p>{program.summary}</p>
              <p className="text-sm text-teks-lembut">{program.division}</p>
            </div>
          </Card>
        ))}
      </ul>
    </Section>
  )
}
