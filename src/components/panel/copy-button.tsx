'use client'

import { useState, type ReactNode } from 'react'
import { Button } from './button'
import { StatusLine } from './status-line'

type CopyButtonProps = { text: string; look?: 'utama' | 'garis'; children: ReactNode }

/** Menyalin teks, lalu menulis hasilnya di sampingnya. Dipasang di dalam Actions. */
export function CopyButton({ text, look, children }: CopyButtonProps) {
  const [result, setResult] = useState<'ok' | 'gagal'>()

  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      setResult('ok')
    } catch {
      setResult('gagal')
    }
  }

  return (
    <>
      <Button look={look} onClick={copy}>
        {children}
      </Button>
      <StatusLine failed={result === 'gagal'}>
        {result === 'ok' && 'Sudah disalin.'}
        {result === 'gagal' &&
          'Peramban ini menolak penyalinan. Tandai teksnya, lalu salin sendiri.'}
      </StatusLine>
    </>
  )
}
