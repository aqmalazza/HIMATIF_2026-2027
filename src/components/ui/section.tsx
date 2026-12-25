import type { ReactNode } from 'react'

type SectionProps = { id: string; title: string; children: ReactNode }

export function Section({ id, title, children }: SectionProps) {
  return (
    <section id={id} aria-labelledby={`judul-${id}`} className="border-t border-garis py-16">
      <div className="mx-auto max-w-6xl px-4">
        <h2 id={`judul-${id}`} className="mb-8 text-2xl font-bold">
          {title}
        </h2>
        {children}
      </div>
    </section>
  )
}
