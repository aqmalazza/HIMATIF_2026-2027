import type { ReactNode } from 'react'

type SectionProps = { id: string; title: string; children: ReactNode }

// Latar berselang-seling mengikuti section yang tampil, jadi tetap rapi saat ada yang disembunyikan.
export function Section({ id, title, children }: SectionProps) {
  return (
    <section id={id} aria-labelledby={`judul-${id}`} className="py-16 odd:bg-latar-lembut md:py-24">
      <div className="mx-auto max-w-6xl px-4">
        <h2
          id={`judul-${id}`}
          className="mb-8 text-3xl font-extrabold text-navy md:mb-12 md:text-4xl"
        >
          {title}
        </h2>
        {children}
      </div>
    </section>
  )
}
