import { useId, type ReactNode } from 'react'
import { classes } from './classes'
import css from './panel.module.css'
import surface from './surface.module.css'

type PanelProps = { title: string; aside?: ReactNode; className?: string; children: ReactNode }

/** Satu kelompok isi dengan judul, dan tautan atau tombol di kanannya. */
export function Panel({ title, aside, className, children }: PanelProps) {
  const id = useId()
  return (
    <section aria-labelledby={id} className={classes(surface.bidang, css.panel, className)}>
      <header>
        <h2 id={id}>{title}</h2>
        {aside}
      </header>
      {children}
    </section>
  )
}
