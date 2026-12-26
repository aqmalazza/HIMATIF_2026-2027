import { Reveal } from '@/components/motion/reveal'
import { Card } from '@/components/ui/card'
import { ExternalLink } from '@/components/ui/external-link'
import { ImageBox } from '@/components/ui/image-box'
import { Label } from '@/components/ui/label'
import { Section } from '@/components/ui/section'
import type { Project } from '@/server/content'

export function Projects({ projects }: { projects: Project[] }) {
  return (
    <Section id="karya" title="Karya mahasiswa">
      <Reveal move="naik" target="ul > li">
        <ul className="grid gap-x-8 gap-y-14 md:grid-cols-2">
          {projects.map((project, index) => (
            // Karya pertama adalah karya utama: selebar halaman, dengan gambar di samping teks.
            <Card
              key={project.title}
              className="group md:first:col-span-2 md:first:flex-row md:first:gap-12"
            >
              <ImageBox
                src={project.image}
                alt={project.imageAlt}
                title={project.title}
                order={index + 2}
                sizes={
                  index === 0 ? '(min-width: 768px) 60vw, 100vw' : '(min-width: 768px) 50vw, 100vw'
                }
                className="aspect-video md:group-first:w-3/5"
              />
              <div className="flex-1 space-y-4 pt-6 md:group-first:self-center md:group-first:pt-0">
                <h3 className="text-xl md:group-first:text-4xl">{project.title}</h3>
                <p className="text-teks-lembut">
                  {project.members.join(', ')} · {project.year}
                </p>
                <ul aria-label="Teknologi" className="flex flex-wrap gap-2">
                  {project.techStack.slice(0, 3).map((tech) => (
                    <li key={tech}>
                      <Label>{tech}</Label>
                    </li>
                  ))}
                </ul>
                {(project.demoUrl || project.repoUrl) && (
                  <p className="flex gap-6">
                    {project.demoUrl && (
                      <ExternalLink href={project.demoUrl}>
                        Lihat demo<span className="sr-only"> {project.title}</span>
                      </ExternalLink>
                    )}
                    {project.repoUrl && (
                      <ExternalLink href={project.repoUrl}>
                        Lihat kode<span className="sr-only"> {project.title}</span>
                      </ExternalLink>
                    )}
                  </p>
                )}
              </div>
            </Card>
          ))}
        </ul>
      </Reveal>
    </Section>
  )
}
