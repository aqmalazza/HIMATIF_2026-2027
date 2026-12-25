import type { ReactNode } from 'react'

type SectionProps = { id: string; title: string; children: ReactNode }

export function Section({ id, title, children }: SectionProps) {
  return (
    <section id={id} aria-labelledby={`judul-${id}`} className="relative bg-latar py-16 md:py-28">
      <div className="wadah">
        <h2 id={`judul-${id}`} className="mb-10 text-3xl md:mb-14 md:text-5xl 2xl:text-6xl">
          {title}
        </h2>
        {children}
      </div>
    </section>
  )
}
