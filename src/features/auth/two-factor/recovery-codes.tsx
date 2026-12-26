'use client'

import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/panel/button'
import { StatusLine } from '@/components/panel/status-line'
import css from './two-factor.module.css'

type RecoveryCodesProps = {
  codes: string[]
  email: string
  doneLabel: string
  onDone: () => void
}

/** Kode pemulihan hanya tampil sekali, jadi cara menyimpannya langsung disediakan. */
export function RecoveryCodes({ codes, email, doneLabel, onDone }: RecoveryCodesProps) {
  const [note, setNote] = useState<string>()
  const heading = useRef<HTMLHeadingElement>(null)
  const text = `Kode pemulihan dashboard HIMATIF UNINUS\n${email}\n\n${codes.join('\n')}\n`

  // Layarnya berganti setelah kodenya benar, jadi pembaca layar dipindahkan ke isi yang baru.
  useEffect(() => heading.current?.focus(), [])

  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      setNote('Sudah disalin. Tempel di tempat yang aman.')
    } catch {
      setNote('Peramban ini tidak mengizinkan penyalinan. Unduh atau catat kodenya.')
    }
  }

  function download() {
    const address = URL.createObjectURL(new Blob([text], { type: 'text/plain' }))
    const link = Object.assign(document.createElement('a'), {
      href: address,
      download: 'kode-pemulihan-himatif.txt',
    })
    link.click()
    URL.revokeObjectURL(address)
    setNote('Sudah diunduh. Pindahkan berkasnya ke tempat yang aman.')
  }

  return (
    <div className={css.pemulihan}>
      <h3 ref={heading} tabIndex={-1}>
        Simpan sepuluh kode pemulihan ini
      </h3>
      <p>
        Kode ini menggantikan aplikasi autentikator jika HP Anda hilang. Setiap kode hanya berlaku
        sekali, dan daftarnya tidak akan ditampilkan lagi.
      </p>
      <ul>
        {codes.map((code) => (
          <li key={code}>
            <code>{code}</code>
          </li>
        ))}
      </ul>
      <div className={css.tombol}>
        <Button onClick={copy}>Salin</Button>
        <Button onClick={download}>Unduh</Button>
        <Button look="utama" onClick={onDone}>
          {doneLabel}
        </Button>
      </div>
      <StatusLine>{note}</StatusLine>
    </div>
  )
}
