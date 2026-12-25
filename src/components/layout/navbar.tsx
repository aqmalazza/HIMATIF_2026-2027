'use client'

import { useEffect, useRef, useState } from 'react'
import { ImageBox } from '@/components/ui/image-box'
import type { SectionLink } from '@/features/landing/sections'

type NavbarProps = { shortName: string; logo: string | null; links: SectionLink[] }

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
    <li key={id}>
      <a
        href={`#${id}`}
        aria-current={active === id ? 'true' : undefined}
        onClick={onSelect}
        className={`inline-block px-3 py-2 aria-[current]:underline ${
          isButton ? 'bg-aksen text-aksen-teks' : ''
        }`}
      >
        {label}
      </a>
    </li>
  ))
}

export function Navbar({ shortName, logo, links }: NavbarProps) {
  const menu = useRef<HTMLDialogElement>(null)
  const active = useActiveSection(links.map((link) => link.id).join(' '))

  return (
    <header className="sticky top-0 z-10 border-b border-garis bg-latar">
      <div className="mx-auto flex h-navbar max-w-6xl items-center justify-between gap-4 px-4">
        <a href="#beranda" className="flex min-w-0 items-center gap-3 font-bold">
          <ImageBox src={logo} alt="" sizes="40px" className="size-10 shrink-0" />
          <span className="truncate">{shortName}</span>
        </a>

        <nav aria-label="Menu utama" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            <NavLinks links={links} active={active} />
          </ul>
        </nav>

        <button
          type="button"
          aria-haspopup="dialog"
          onClick={() => menu.current?.showModal()}
          className="border border-aksen px-4 py-2 lg:hidden"
        >
          Menu
        </button>
      </div>

      {/* <dialog> bawaan browser sudah menangani Esc, kunci fokus, dan mengembalikan fokus. */}
      <dialog
        ref={menu}
        aria-label="Menu utama"
        className="m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto overscroll-contain bg-latar p-4 text-teks"
      >
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => menu.current?.close()}
            className="border border-aksen px-4 py-2"
          >
            Tutup
          </button>
        </div>
        <nav aria-label="Menu utama">
          <ul className="mt-4 flex flex-col items-start gap-3 text-xl">
            <NavLinks links={links} active={active} onSelect={() => menu.current?.close()} />
          </ul>
        </nav>
      </dialog>
    </header>
  )
}
