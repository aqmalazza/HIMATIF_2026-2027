import type { ReactNode } from 'react'
import css from './split.module.css'

/** Isi utama di kiri dan keterangannya di kanan. Di layar kecil keterangannya turun ke bawah. */
export const Split = ({ children, aside }: { children: ReactNode; aside: ReactNode }) => (
  <div className={css.belah}>
    <div>{children}</div>
    <div>{aside}</div>
  </div>
)
