import type { Change } from '../changes'
import css from './change-text.module.css'

/** Nilai lama yang dicoret, lalu nilai barunya. */
export const ChangeText = ({ from, to }: Pick<Change, 'from' | 'to'>) =>
  from === undefined ? (
    to
  ) : (
    <>
      <del className={css.lama}>{from}</del> <span aria-hidden="true">→</span>{' '}
      <ins className={css.baru}>{to}</ins>
    </>
  )
