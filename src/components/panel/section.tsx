import type { ReactNode } from 'react'
import css from './section.module.css'
import surface from './surface.module.css'

type SectionProps = { id: string; title: string; note?: ReactNode; children: ReactNode }

/** Satu bagian pengaturan: judul dan penjelasannya di kiri, isinya dalam panel di kanan. */
export const Section = ({ id, title, note, children }: SectionProps) => (
  <section id={id} aria-labelledby={`${id}-judul`} className={css.bagian}>
    <div>
      <h2 id={`${id}-judul`}>{title}</h2>
      {note && <p>{note}</p>}
    </div>
    <div className={surface.bidang}>{children}</div>
  </section>
)
