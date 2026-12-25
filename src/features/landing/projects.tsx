import { Card } from '@/components/ui/card'
import { ExternalLink } from '@/components/ui/external-link'
import { ImageBox } from '@/components/ui/image-box'
import { Label } from '@/components/ui/label'
import { Section } from '@/components/ui/section'
import type { Project } from '@/server/content'

export function Projects({ projects }: { projects: Project[] }) {
  return (
    <Section id="karya" title="Karya mahasiswa">
      <ul className="grid gap-6 md:grid-cols-2">
        {projects.map((project, index) => (
          // Karya pertama adalah karya utama dan memakai lebar penuh.
          <Card key={project.title} className="md:first:col-span-2">
            <ImageBox
              src={project.image}
              alt={project.imageAlt}
              sizes={index === 0 ? '100vw' : '(min-width: 768px) 50vw, 100vw'}
              className="aspect-video"
            />
            <div className="space-y-3 p-4">
              <h3 className="text-lg font-bold">{project.title}</h3>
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
                <p className="flex gap-4">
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
    </Section>
  )
}
