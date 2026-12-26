import Link from 'next/link'
import type { CSSProperties, ReactNode } from 'react'
import css from './facts.module.css'

export type Fact = { label: string; value: number | string; note: ReactNode; href: string }

/** Angka utama tanpa kotak: hanya garis rambut dengan tanda tambah di pertemuannya (TMP-02). */
export function Facts({ items }: { items: Fact[] }) {
  return (
    <ul className={css.fakta} style={{ '--banyak': items.length } as CSSProperties}>
      {items.map(({ label, value, note, href }) => (
        <li key={label}>
          <Link href={href} prefetch={false}>
            <span>{label}</span>
            <strong>
              <i>{value}</i>
            </strong>
            <small>{note}</small>
          </Link>
        </li>
      ))}
    </ul>
  )
}
