import type { CSSProperties } from 'react'
import { ExternalLink } from '@/components/ui/external-link'
import { ImageBox } from '@/components/ui/image-box'
import { Label } from '@/components/ui/label'
import { Section } from '@/components/ui/section'
import type { Project } from '@/server/content'
import { twoDigits } from '../format'

/**
 * Karya mahasiswa sebagai lembaran besar yang saling menumpuk: setiap karya tertahan di layar sampai
 * karya berikutnya menutupinya. Letaknya di projects.css, geraknya di projects-animation.ts.
 */
export function Projects({ projects }: { projects: Project[] }) {
  return (
    <Section id="karya" title="Karya mahasiswa">
      <ul className="karya">
        {projects.map((project, index) => (
          <li
            key={project.title}
            data-karya
            className="karya-tempat"
            style={{ '--ke': index } as CSSProperties}
          >
            <article className="karya-lembar">
              <ImageBox
                src={project.image}
                alt={project.imageAlt}
                title={project.title}
                order={index + 2}
                sizes="(min-width: 1024px) 60vw, 100vw"
                className="karya-gambar"
              />
              <div className="karya-teks">
                <p aria-hidden="true" className="karya-nomor">
                  {twoDigits(index + 1)}
                </p>
                <div className="space-y-4">
                  <h3>{project.title}</h3>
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
                    <p className="flex gap-6 pt-2">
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
              </div>
            </article>
          </li>
        ))}
      </ul>
    </Section>
  )
}
