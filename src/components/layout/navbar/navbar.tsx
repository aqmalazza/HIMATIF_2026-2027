'use client'

import { useRef } from 'react'
import { ThemeToggle } from '@/components/theme/theme-toggle'
import { Logo } from '@/components/ui/logo'
import type { SectionLink } from '../section-link'
import { MobileMenu } from './mobile-menu'
import { NavLinks } from './nav-links'
import { useActiveSection } from './use-active-section'
import { useCompact } from './use-compact'

type NavbarProps = {
  title: string
  subtitle: string
  logo: string | null
  cabinetLogo: string | null
  links: SectionLink[]
}

export function Navbar({ title, subtitle, logo, cabinetLogo, links }: NavbarProps) {
  const menu = useRef<HTMLDialogElement>(null)
  const active = useActiveSection(links.map((link) => link.id).join(' '))
  const { compact, top } = useCompact()

  return (
    <header
      data-ringkas={compact ? (top ? 'atas' : 'lewat') : undefined}
      data-getar
      className="kepala sticky top-0 z-10"
    >
      <div className="wadah flex h-navbar items-center gap-0.5 sm:gap-3 xl:gap-8">
        <a href="#beranda" className="mr-auto flex min-w-0 items-center gap-2 sm:gap-4 xl:mr-0">
          <span data-hempas className="shrink-0">
            <Logo src={logo} size={44} className="size-9 sm:size-11" />
          </span>
          {cabinetLogo && (
            <span data-hempas className="shrink-0">
              <Logo src={cabinetLogo} size={44} className="h-8 w-auto sm:h-9" />
            </span>
          )}
          <span className="min-w-0 leading-tight">
            <span
              data-hempas
              className="block truncate text-sm font-semibold tracking-tight sm:text-base"
            >
              {title}
            </span>{' '}
            <span
              data-hempas
              className="nama-himpunan block truncate text-[clamp(0.625rem,2.9vw,0.6875rem)] text-teks-lembut sm:text-[0.8125rem]"
            >
              {subtitle}
            </span>
          </span>
        </a>

        <nav aria-label="Menu utama" className="menu-utama hidden flex-1 xl:block">
          <ul className="flex items-center gap-1 text-[0.9375rem]">
            <NavLinks links={links} active={active} />
          </ul>
        </nav>

        <ThemeToggle />

        <button
          type="button"
          aria-haspopup="dialog"
          onClick={() => menu.current?.showModal()}
          className="tombol-menu flex min-h-11 min-w-9 shrink-0 items-center justify-center rounded-kartu border-teks/40 font-medium sm:border sm:px-5 xl:hidden"
        >
          {/* Di HP tombolnya berupa ikon, supaya dua baris nama di sebelahnya muat. */}
          <svg viewBox="0 0 20 14" aria-hidden="true" className="w-5 sm:hidden">
            <path
              d="M1 2h18M1 12h18"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
          <span className="sr-only sm:not-sr-only">Menu</span>
        </button>
      </div>

      <MobileMenu ref={menu} links={links} active={active} />
    </header>
  )
}
