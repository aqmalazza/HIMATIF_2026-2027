'use client'

import { useEffect, useRef, useState } from 'react'
import { Logo } from '@/components/ui/logo'
import type { SectionLink } from '@/features/landing/sections'

type NavbarProps = {
  title: string
  subtitle: string
  logo: string | null
  cabinetLogo: string | null
  links: SectionLink[]
}

/** Menandai section yang sedang berada di sekitar tengah layar. */
function useActiveSection(ids: string) {
  const [active, setActive] = useState<string | null>(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const { id } = entry.target
          if (entry.isIntersecting) setActive(id)
          else setActive((current) => (current === id ? null : current))
        }
      },
      { rootMargin: '-40% 0px -59% 0px' },
    )
    for (const id of ids.split(' ')) {
      const section = document.getElementById(id)
      if (section) observer.observe(section)
    }
    return () => observer.disconnect()
  }, [ids])

  return active
}

type NavLinksProps = { links: SectionLink[]; active: string | null; onSelect?: () => void }

function NavLinks({ links, active, onSelect }: NavLinksProps) {
  return links.map(({ id, label, isButton }) => (
    <li key={id} className={isButton ? 'xl:ml-auto' : undefined}>
      <a
        href={`#${id}`}
        aria-current={active === id ? 'true' : undefined}
        onClick={onSelect}
        className={`inline-block rounded-full px-3 py-2 decoration-cyan decoration-4 underline-offset-8 aria-[current]:underline ${
          isButton
            ? 'bg-navy px-5 text-white hover:bg-royal in-[dialog]:bg-cyan in-[dialog]:text-navy'
            : 'hover:text-royal in-[dialog]:hover:text-cyan'
        }`}
      >
        {label}
      </a>
    </li>
  ))
}

export function Navbar({ title, subtitle, logo, cabinetLogo, links }: NavbarProps) {
  const menu = useRef<HTMLDialogElement>(null)
  const active = useActiveSection(links.map((link) => link.id).join(' '))

  return (
    <header className="sticky top-0 z-10 border-b border-garis bg-latar">
      <div className="wadah flex h-navbar items-center justify-between gap-3 xl:gap-8">
        <a href="#beranda" className="flex min-w-0 items-center gap-2.5 sm:gap-4">
          <Logo src={logo} size={44} className="size-10 shrink-0 sm:size-11" />
          <span aria-hidden="true" className="h-8 w-px shrink-0 bg-garis" />
          {cabinetLogo && (
            <Logo src={cabinetLogo} size={44} className="hidden h-9 w-auto shrink-0 sm:block" />
          )}
          <span className="min-w-0 leading-tight">
            <span className="block truncate text-sm font-extrabold tracking-tight text-navy sm:text-base">
              {title}
            </span>{' '}
            <span className="block truncate text-[0.6875rem] font-medium text-teks-lembut sm:text-[0.8125rem]">
              {subtitle}
            </span>
          </span>
        </a>

        <nav aria-label="Menu utama" className="hidden flex-1 xl:block">
          <ul className="flex items-center gap-1 font-semibold">
            <NavLinks links={links} active={active} />
          </ul>
        </nav>

        <button
          type="button"
          aria-haspopup="dialog"
          onClick={() => menu.current?.showModal()}
          className="flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-full border-2 border-navy font-bold text-navy sm:px-5 xl:hidden"
        >
          {/* Di HP tombolnya berupa ikon, supaya dua baris nama di sebelahnya muat. */}
          <svg viewBox="0 0 20 14" aria-hidden="true" className="w-5 sm:hidden">
            <path
              d="M1 2h18M1 12h18"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </svg>
          <span className="sr-only sm:not-sr-only">Menu</span>
        </button>
      </div>

      {/* <dialog> bawaan browser sudah menangani Esc, kunci fokus, dan mengembalikan fokus. */}
      <dialog
        ref={menu}
        aria-label="Menu utama"
        className="di-atas-navy m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto overscroll-contain bg-navy p-4 text-white"
      >
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => menu.current?.close()}
            className="min-h-11 rounded-full border-2 border-white/70 px-5 font-bold"
          >
            Tutup
          </button>
        </div>
        <nav aria-label="Menu utama">
          <ul className="mt-4 flex flex-col items-start gap-4 text-2xl font-bold">
            <NavLinks links={links} active={active} onSelect={() => menu.current?.close()} />
          </ul>
        </nav>
      </dialog>
    </header>
  )
}
