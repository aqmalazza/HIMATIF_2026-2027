'use client'

import { useEffect, useRef, useState } from 'react'
import { ThemeToggle } from '@/components/theme/theme-toggle'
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

/** Header tampil ringkas selama hero, Tentang, dan teks berjalan di layar. */
function useCompact() {
  const [compact, setCompact] = useState(true)
  /** Benar sebelum ada teks yang lewat di bawah header. */
  const [top, setTop] = useState(true)

  useEffect(() => {
    const opening = document.querySelector('[data-akhir-panggung]')
    if (!opening) return
    // Selesai begitu tepi bawah teks berjalan melewati tengah layar. Beberapa laporan bisa datang
    // sekaligus saat halaman digulir begitu dibuka, jadi yang dipakai selalu yang terakhir.
    const observer = new IntersectionObserver((all) => setCompact(all.at(-1)!.isIntersecting), {
      rootMargin: '-50% 0px 1000000px 0px',
    })
    observer.observe(opening)
    const title = new IntersectionObserver((all) => setTop(all.at(-1)!.isIntersecting), {
      threshold: 1,
      rootMargin: '-80px 0px 1000000px 0px',
    })
    const heading = document.querySelector('h1')
    if (heading) title.observe(heading)
    return () => {
      observer.disconnect()
      title.disconnect()
    }
  }, [])

  return { compact, top }
}

type NavLinksProps = { links: SectionLink[]; active: string | null; onSelect?: () => void }

function NavLinks({ links, active, onSelect }: NavLinksProps) {
  return links.map(({ id, label, isButton }) => (
    <li key={id} className={isButton ? 'xl:ml-auto' : undefined}>
      <a
        href={`#${id}`}
        aria-current={active === id ? 'true' : undefined}
        onClick={onSelect}
        className={`inline-block px-3 py-2 underline-offset-8 transition-colors aria-[current]:underline ${
          isButton
            ? 'rounded-kartu border border-teks/40 px-5 hover:border-teks in-[dialog]:border-0 in-[dialog]:px-3'
            : 'text-teks-lembut hover:text-teks aria-[current]:text-teks in-[dialog]:text-teks'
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

  const { compact, top } = useCompact()

  return (
    <header
      data-ringkas={compact ? (top ? 'atas' : 'lewat') : undefined}
      className="kepala sticky top-0 z-10"
    >
      <div className="wadah flex h-navbar items-center gap-0.5 sm:gap-3 xl:gap-8">
        <a href="#beranda" className="mr-auto flex min-w-0 items-center gap-2 sm:gap-4 xl:mr-0">
          <Logo src={logo} size={44} className="size-9 shrink-0 sm:size-11" />
          {cabinetLogo && (
            <Logo src={cabinetLogo} size={44} className="logo-kabinet h-8 w-auto shrink-0 sm:h-9" />
          )}
          <span className="min-w-0 leading-tight">
            <span className="block truncate text-sm font-semibold tracking-tight sm:text-base">
              {title}
            </span>{' '}
            <span className="block truncate text-[clamp(0.625rem,2.9vw,0.6875rem)] text-teks-lembut sm:text-[0.8125rem]">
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

      {/* <dialog> bawaan browser sudah menangani Esc, kunci fokus, dan mengembalikan fokus. */}
      <dialog
        ref={menu}
        aria-label="Menu utama"
        className="m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto overscroll-contain bg-latar px-(--spacing-tepi) py-3.5 text-teks"
      >
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => menu.current?.close()}
            className="min-h-11 rounded-kartu border border-teks/40 px-5 font-medium"
          >
            Tutup
          </button>
        </div>
        <nav aria-label="Menu utama">
          <ul className="mt-8 -ml-3 flex flex-col items-start gap-3 text-3xl font-medium tracking-tight">
            <NavLinks links={links} active={active} onSelect={() => menu.current?.close()} />
          </ul>
        </nav>
      </dialog>
    </header>
  )
}
