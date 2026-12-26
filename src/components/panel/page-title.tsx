import Link from 'next/link'
import type { ReactNode } from 'react'
import { Icon } from './icon'
import css from './page-title.module.css'

type PageTitleProps = {
  children: ReactNode
  /** Halaman di atasnya, untuk halaman yang dibuka dari sebuah daftar. */
  back?: { href: string; label: string }
  aside?: ReactNode
}

/** Judul di awal halaman, dengan keterangan atau tombol di sisi kanannya. */
export const PageTitle = ({ children, back, aside }: PageTitleProps) => (
  <header className={css.judul}>
    <div>
      {back && (
        <Link href={back.href} prefetch={false} className={css.kembali}>
          <Icon name="back" />
          {back.label}
        </Link>
      )}
      <h1>{children}</h1>
    </div>
    {aside && <div className={css.sisi}>{aside}</div>}
  </header>
)
