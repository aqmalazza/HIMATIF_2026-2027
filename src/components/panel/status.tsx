import css from './status.module.css'

type StatusProps = {
  /** Diam berarti tidak perlu dilihat, perhatian berarti perlu ditindak. */
  tone?: 'aktif' | 'diam' | 'perhatian'
  children: string
}

/** Keadaan sebuah data: satu titik dan satu kata. Artinya selalu ada di katanya (TMP-06). */
export const Status = ({ tone = 'aktif', children }: StatusProps) => (
  <span className={css.status} data-nada={tone}>
    {children}
  </span>
)
