'use client'

import { useEffect, useId, useRef, type ReactNode } from 'react'
import { Button } from './button'
import { classes } from './classes'
import css from './dialog.module.css'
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
      className={classes(surface.terbalik, css.dialog)}
    >
      <header>
        <h2 id={titleId}>{title}</h2>
        <Button onClick={() => dialog.current!.close()}>Tutup</Button>
      </header>
      {children}
    </dialog>
  )
}
