import type { MenuLink } from '@/components/panel/shell/menu-links'
import { can, type Access } from '@/server/auth/permissions'
import type { CurrentSession } from '@/server/auth/session'

/** Halaman di menu utama. Fitur yang selesai ditambahkan satu baris di sini (STR-03). */
export const pages: (MenuLink & { access: Access })[] = [
  { href: '/dashboard', label: 'Ringkasan', access: 'signed-in' },
]

/** Hanya halaman yang boleh dibuka pemegang perannya (DSB-01). */
export const menuFor = (session: Pick<CurrentSession, 'role' | 'permissions'>): MenuLink[] =>
  pages.filter(({ access }) => can(session, access)).map(({ href, label }) => ({ href, label }))
