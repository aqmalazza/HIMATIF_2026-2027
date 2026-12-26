import type { ReactNode } from 'react'
import css from './page-title.module.css'

type PageTitleProps = { children: ReactNode; aside?: ReactNode }

/** Judul besar di awal halaman, dengan keterangan atau tombol di sisi kanannya. */
export function PageTitle({ children, aside }: PageTitleProps) {
  return (
    <header className={css.judul}>
      <h1>
        <span>{children}</span>
      </h1>
      {aside && <div className={css.sisi}>{aside}</div>}
    </header>
  )
}
