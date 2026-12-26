import type { ReactNode } from 'react'
import css from './notice.module.css'

type NoticeProps = { title: string; children: ReactNode; actions: ReactNode }

/** Halaman yang tidak punya isi untuk ditampilkan, selalu dengan langkah berikutnya (TMP-08). */
export const Notice = ({ title, children, actions }: NoticeProps) => (
  <div className={css.kabar}>
    <h1>{title}</h1>
    <p>{children}</p>
    <div>{actions}</div>
  </div>
)
