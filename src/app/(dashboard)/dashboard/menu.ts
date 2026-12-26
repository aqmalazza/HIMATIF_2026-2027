import type { MenuGroup, MenuLink } from '@/components/panel/shell/menu'
import { can, type Access } from '@/server/auth/permissions'
import type { CurrentSession } from '@/server/auth/session'

type Page = MenuLink & { access: Access }

/** Semua halaman di menu. Fitur yang selesai ditambahkan satu baris di sini (STR-03). */
const menu: { label?: string; pages: Page[] }[] = [
  { pages: [{ href: '/dashboard', label: 'Ringkasan', icon: 'overview', access: 'signed-in' }] },
  {
    label: 'Kelola',
    pages: [
      {
        href: '/dashboard/akun-pengurus',
        label: 'Akun pengurus',
        icon: 'accounts',
        access: 'admin',
      },
      { href: '/dashboard/peran', label: 'Peran', icon: 'roles', access: 'admin' },
      {
        href: '/dashboard/jejak-audit',
        label: 'Jejak audit',
        icon: 'audit',
        access: 'audit.view',
      },
      { href: '/dashboard/pengaturan', label: 'Pengaturan', icon: 'settings', access: 'admin' },
    ],
  },
]

export const menuPages = menu.flatMap(({ pages }) => pages)

/** Hanya halaman yang boleh dibuka pemegang perannya (DSB-01). */
export const menuFor = (session: Pick<CurrentSession, 'role' | 'permissions'>): MenuGroup[] =>
  menu
    .map(({ label, pages }) => ({
      label,
      links: pages
        .filter(({ access }) => can(session, access))
        .map(({ href, label, icon }) => ({ href, label, icon })),
    }))
    .filter(({ links }) => links.length > 0)
