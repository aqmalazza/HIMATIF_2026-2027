import type { ReactNode } from 'react'
import css from './section.module.css'

type SectionProps = { id: string; title: string; note?: ReactNode; children: ReactNode }

/** Satu bagian halaman: judul dan penjelasannya di kiri, isinya di kanan. */
export function Section({ id, title, note, children }: SectionProps) {
  return (
    <section id={id} aria-labelledby={`${id}-judul`} className={css.bagian}>
      <div>
        <h2 id={`${id}-judul`}>{title}</h2>
        {note && <p>{note}</p>}
      </div>
      <div>{children}</div>
    </section>
  )
}
