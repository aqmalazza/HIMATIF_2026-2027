'use client'

import Link, { useLinkStatus } from 'next/link'
import { usePathname } from 'next/navigation'
import css from './menu.module.css'

export type MenuLink = { href: string; label: string }

/** Halaman beserta semua halaman di bawahnya, kecuali Ringkasan yang hanya cocok dengan dirinya. */
const isOpen = (href: string, pathname: string) =>
  pathname === href || (href !== '/dashboard' && pathname.startsWith(`${href}/`))

export function MenuLinks({ links }: { links: MenuLink[] }) {
  const pathname = usePathname()
  return links.map(({ href, label }) => (
    <li key={href}>
      <Link
        href={href}
        // Pengambilan lebih awal terhitung sebagai kegiatan, padahal penggunanya tidak berbuat apa-apa.
        prefetch={false}
        aria-current={isOpen(href, pathname) ? 'page' : undefined}
        className={css.tautan}
      >
        {label}
        <Dot />
      </Link>
    </li>
  ))
}

/** Titik di bawah menu. Berdenyut selama halamannya diambil dari server (TMP-08). */
function Dot() {
  const { pending } = useLinkStatus()
  return <i aria-hidden="true" data-memuat={pending || undefined} className={css.titik} />
}
