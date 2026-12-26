import type { ReactNode } from 'react'
import { classes } from './classes'
import css from './empty.module.css'
import surface from './surface.module.css'

/** Daftar yang belum ada isinya, dengan langkah berikutnya jika ada (TMP-08). */
export const Empty = ({ children, action }: { children: ReactNode; action?: ReactNode }) => (
  <div className={classes(surface.bidang, css.kosong)}>
    <p>{children}</p>
    {action}
  </div>
)
