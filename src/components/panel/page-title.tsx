import type { ReactNode } from 'react'
import css from './page-title.module.css'

type PageTitleProps = { children: ReactNode; aside?: ReactNode }

/** Judul di awal halaman, dengan keterangan atau tombol di sisi kanannya. */
export const PageTitle = ({ children, aside }: PageTitleProps) => (
  <header className={css.judul}>
    <h1>{children}</h1>
    {aside && <div className={css.sisi}>{aside}</div>}
  </header>
)
