import type { RefObject } from 'react'
import type { SectionLink } from '../section-link'
import { NavLinks } from './nav-links'

type MobileMenuProps = {
  ref: RefObject<HTMLDialogElement | null>
  links: SectionLink[]
  active: string | null
}

/** Menu satu layar penuh untuk HP dan tablet. */
export function MobileMenu({ ref, links, active }: MobileMenuProps) {
  const close = () => ref.current?.close()

  return (
    // <dialog> bawaan browser sudah menangani Esc, kunci fokus, dan mengembalikan fokus.
    <dialog
      ref={ref}
      aria-label="Menu utama"
      className="m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto overscroll-contain bg-latar px-(--spacing-tepi) py-3.5 text-teks"
    >
      <div className="flex justify-end">
        <button
          type="button"
          onClick={close}
          className="min-h-11 rounded-kartu border border-teks/40 px-5 font-medium"
        >
          Tutup
        </button>
      </div>
      <nav aria-label="Menu utama">
        <ul className="mt-8 -ml-3 flex flex-col items-start gap-3 text-3xl font-medium tracking-tight">
          <NavLinks links={links} active={active} onSelect={close} />
        </ul>
      </nav>
    </dialog>
  )
}
