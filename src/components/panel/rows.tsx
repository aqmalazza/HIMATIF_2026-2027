import type { ComponentProps, ReactNode } from 'react'
import { classes } from './classes'
import css from './rows.module.css'

/** Daftar dengan garis rambut di antara barisnya. */
export const Rows = ({ className, ...props }: ComponentProps<'ul'>) => (
  <ul className={classes(css.daftar, className)} {...props} />
)

type RowProps = { title: ReactNode; note?: ReactNode; children?: ReactNode }

/** Satu baris: nama dan keterangan di kiri, tombol atau statusnya di kanan. */
export const Row = ({ title, note, children }: RowProps) => (
  <li className={css.baris}>
    <div>
      <h3>{title}</h3>
      {note && <p>{note}</p>}
    </div>
    {children}
  </li>
)
