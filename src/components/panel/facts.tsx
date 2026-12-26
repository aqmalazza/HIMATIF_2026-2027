import Link from 'next/link'
import type { CSSProperties, ReactNode } from 'react'
import css from './facts.module.css'

export type Fact = { label: string; value: number | string; note?: ReactNode; href: string }

/** Angka utama dalam satu panel, dipisah garis tipis dengan tanda tambah di pertemuannya (TMP-02). */
export const Facts = ({ items }: { items: Fact[] }) => (
  <ul className={css.fakta} style={{ '--banyak': items.length } as CSSProperties}>
    {items.map(({ label, value, note, href }) => (
      <li key={label}>
        <Link href={href} prefetch={false}>
          <span>{label}</span>
          <strong>{value}</strong>
          {note && <small>{note}</small>}
        </Link>
      </li>
    ))}
  </ul>
)
