'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Icon, type IconName } from '../icon'
import { LinkDot } from '../link-dot'
import css from './menu.module.css'

export type MenuLink = { href: string; label: string; icon: IconName }
export type MenuGroup = { label?: string; links: MenuLink[] }

/** Halaman beserta semua halaman di bawahnya, kecuali Ringkasan yang hanya cocok dengan dirinya. */
const isOpen = (href: string, pathname: string) =>
  pathname === href || (href !== '/dashboard' && pathname.startsWith(`${href}/`))

/** Dipakai sisi kiri di layar lebar, dan panel Menu di HP. */
export function Menu({ groups }: { groups: MenuGroup[] }) {
  const pathname = usePathname()
  return groups.map(({ label, links }) => (
    <div key={label ?? ''} className={css.kelompok}>
      {label && <p aria-hidden="true">{label}</p>}
      <ul aria-label={label}>
        {links.map(({ href, label, icon }) => (
          <li key={href}>
            <Link
              href={href}
              // Pengambilan lebih awal terhitung sebagai kegiatan, padahal penggunanya tidak berbuat
              // apa-apa.
              prefetch={false}
              aria-current={isOpen(href, pathname) ? 'page' : undefined}
              className={css.tautan}
            >
              <Icon name={icon} />
              {label}
              <LinkDot className={css.titik} />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  ))
}
