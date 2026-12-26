import type { ComponentProps, ReactNode } from 'react'
import { classes } from './classes'
import css from './rows.module.css'

/** Daftar dengan garis rambut di antara barisnya. */
export const Rows = ({ className, ...props }: ComponentProps<'ul'>) => (
  <ul className={classes(css.daftar, className)} {...props} />
)

type RowProps = {
  title: ReactNode
  /** Di samping namanya, misalnya keadaannya. */
  status?: ReactNode
  note?: ReactNode
  children?: ReactNode
}

/** Satu baris: nama dan keterangan di kiri, tombolnya di kanan. */
export const Row = ({ title, status, note, children }: RowProps) => (
  <li className={css.baris}>
    <div>
      <div className={css.kepala}>
        <h3>{title}</h3>
        {status}
      </div>
      {note && <p>{note}</p>}
    </div>
    {children}
  </li>
)
