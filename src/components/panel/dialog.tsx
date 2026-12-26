'use client'

import { useEffect, useId, useRef, type ReactNode } from 'react'
import { classes } from './classes'
import css from './dialog.module.css'
import { IconButton } from './icon-button'
import surface from './surface.module.css'

type DialogProps = { title: string; onClose: () => void; children: ReactNode }

/**
 * Dialog di atas halaman. Dipasang saat dibuka dan dilepas saat ditutup, jadi isinya selalu mulai
 * dari awal. Esc, kunci fokus, dan mengembalikan fokus sudah ditangani <dialog> bawaan peramban.
 */
export function Dialog({ title, onClose, children }: DialogProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useEffect(() => {
    const element = dialog.current!
    element.showModal()
    return () => element.close()
  }, [])

  return (
    <dialog
      ref={dialog}
      // Di mode pengembangan React memasang dialognya dua kali. Kabar tutup dari pemasangan pertama
      // baru tiba setelah dialognya terbuka lagi, jadi kabar itu diabaikan.
      onClose={({ currentTarget }) => !currentTarget.open && onClose()}
      aria-labelledby={titleId}
      className={classes(surface.melayang, css.dialog)}
    >
      <header>
        <h2 id={titleId}>{title}</h2>
        <IconButton icon="close" label="Tutup" onClick={() => dialog.current!.close()} />
      </header>
      {children}
    </dialog>
  )
}
