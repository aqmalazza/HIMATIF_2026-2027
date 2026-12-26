'use client'

import { usePathname, useSearchParams } from 'next/navigation'
import { ButtonLink } from './button'
import css from './pager.module.css'

/** Nama di alamat halaman untuk "tampilkan yang lebih lama dari data ini". */
export const CURSOR = 'sebelum'

/** Pindah halaman di daftar yang panjang. `older` adalah data terakhir yang tampil, jika masih ada lagi. */
export function Pager({ older }: { older?: string }) {
  const pathname = usePathname()
  const params = useSearchParams()
  const started = params.has(CURSOR)
  if (!older && !started) return null

  const pageAt = (cursor?: string) => {
    const query = new URLSearchParams(params)
    if (cursor) query.set(CURSOR, cursor)
    else query.delete(CURSOR)
    return query.size ? `${pathname}?${query}` : pathname
  }
  return (
    <nav aria-label="Halaman daftar" className={css.halaman}>
      {started && (
        <ButtonLink href={pageAt()} prefetch={false}>
          Terbaru
        </ButtonLink>
      )}
      {older && (
        <ButtonLink href={pageAt(older)} prefetch={false}>
          Lebih lama
        </ButtonLink>
      )}
    </nav>
  )
}
