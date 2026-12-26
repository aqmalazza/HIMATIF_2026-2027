import Link from 'next/link'
import type { CSSProperties, ReactNode } from 'react'
import { classes } from './classes'
import { LinkDot } from './link-dot'
import surface from './surface.module.css'
import css from './table.module.css'

type Column<Item> = {
  label: string
  /** Lebar kolomnya di layar lebar. Bawaannya mengikuti isinya. */
  width?: string
  /** Di HP, isinya pindah ke kanan atas barisnya. Untuk status. */
  corner?: true
  /** Di HP, judul kolomnya ikut ditulis. Untuk isi yang tidak jelas tanpa judulnya. */
  named?: true
  cell: (item: Item) => ReactNode
}

type TableProps<Item> = {
  /** Nama tabelnya untuk pembaca layar. */
  label: string
  items: Item[]
  /** Kolom pertama: nama datanya, keterangan di bawahnya, dan halaman yang dibukanya. */
  main: {
    label: string
    title: (item: Item) => ReactNode
    note?: (item: Item) => ReactNode
    href?: (item: Item) => string | undefined
  }
  columns: Column<Item>[]
}

/**
 * Tabel yang berubah menjadi daftar di HP (TMP-07). Seluruh barisnya bisa ditekan. Perannya ditulis
 * sendiri, karena sebagian peramban melupakannya saat tabel disusun dengan grid.
 */
export function Table<Item extends { id: string }>({
  label,
  items,
  main,
  columns,
}: TableProps<Item>) {
  const widths = ['minmax(0, 1.6fr)', ...columns.map(({ width }) => width ?? 'auto')].join(' ')
  return (
    <table
      role="table"
      aria-label={label}
      className={classes(surface.bidang, css.tabel)}
      style={{ '--kolom': widths } as CSSProperties}
    >
      <thead role="rowgroup">
        <tr role="row">
          {[main, ...columns].map(({ label }) => (
            <th key={label} role="columnheader" scope="col">
              {label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody role="rowgroup">
        {items.map((item) => {
          const href = main.href?.(item)
          const note = main.note?.(item)
          return (
            <tr key={item.id} role="row">
              <th role="rowheader" scope="row">
                {href ? (
                  <Link href={href} prefetch={false}>
                    {main.title(item)}
                    <LinkDot className={css.titik} />
                  </Link>
                ) : (
                  main.title(item)
                )}
                {note && <small>{note}</small>}
              </th>
              {columns.map(({ label, corner, named, cell }) => (
                <td key={label} role="cell" data-pojok={corner} data-judul={named && label}>
                  {cell(item)}
                </td>
              ))}
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}
