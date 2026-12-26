'use client'

import { useEffect, useRef } from 'react'
import { Actions } from '@/components/panel/actions'
import { Button } from '@/components/panel/button'
import { CopyButton } from '@/components/panel/copy-button'
import { accessMessage, type Access } from './message'
import css from './temporary-password.module.css'

type TemporaryPasswordProps = { access: Access; address: string; onDone: () => void }

/** Kata sandi sementara hanya tampil satu kali, di dalam pesan yang siap dikirim ke pemiliknya. */
export function TemporaryPassword({ access, address, onDone }: TemporaryPasswordProps) {
  const intro = useRef<HTMLParagraphElement>(null)
  const message = accessMessage(access, address, new Date())

  // Isi dialognya berganti, jadi pembaca layar dipindahkan ke awal isi yang baru.
  useEffect(() => intro.current?.focus(), [])

  return (
    <div className={css.akses}>
      <p ref={intro} tabIndex={-1}>
        Kirim pesan ini langsung ke {access.name}. Setelah ditutup, kata sandinya tidak bisa dilihat
        lagi.
      </p>
      <pre>{message}</pre>
      <Actions>
        <CopyButton look="utama" text={message}>
          Salin pesan
        </CopyButton>
        <Button onClick={onDone}>Selesai</Button>
      </Actions>
    </div>
  )
}
