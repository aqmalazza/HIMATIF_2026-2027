import Link from 'next/link'
import type { ComponentProps } from 'react'
import css from './button.module.css'
import { classes } from './classes'
import { LinkDot } from './link-dot'

/** Satu tombol `utama` per form. `bahaya` untuk yang mengurangi atau menghapus sesuatu. */
type Look = { look?: 'utama' | 'garis' | 'bahaya' | 'teks' }

export function Button({
  look = 'garis',
  busy = false,
  className,
  ...props
}: ComponentProps<'button'> & Look & { busy?: boolean }) {
  return (
    <button
      type="button"
      // Tidak dimatikan saat sibuk, supaya fokus pembaca layar tidak hilang.
      aria-busy={busy || undefined}
      className={classes(css.tombol, css[look], className)}
      {...props}
    />
  )
}

export function ButtonLink({
  look = 'garis',
  className,
  children,
  ...props
}: ComponentProps<typeof Link> & Look) {
  return (
    <Link className={classes(css.tombol, css[look], className)} {...props}>
      {children}
      <LinkDot className={css.titik} />
    </Link>
  )
}
