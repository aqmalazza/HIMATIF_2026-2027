import type { ComponentProps } from 'react'
import css from './actions.module.css'

/** Sebaris tombol. Kabar hasilnya ditulis di sampingnya, jadi terlihat tanpa menggulir. */
export const Actions = (props: ComponentProps<'div'>) => <div {...props} className={css.tindakan} />
