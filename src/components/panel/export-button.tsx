'use client'

import { useSearchParams } from 'next/navigation'
import { useState, useTransition, type ReactNode } from 'react'
import { idle, type ActionState } from '@/server/action/state'
import { Actions } from './actions'
import { Button } from './button'
import { send, type ServerAction } from './send'
import { ActionStatus } from './status-line'

export type ExportedFile = { name: string; text: string }

type ExportButtonProps = { action: ServerAction<ExportedFile>; children: ReactNode }

/** Mengunduh hasil sebuah tindakan ekspor, menurut saringan yang sedang dipakai di halamannya. */
export function ExportButton({ action, children }: ExportButtonProps) {
  const params = useSearchParams()
  const [state, setState] = useState<ActionState<ExportedFile>>(idle)
  const [pending, startTransition] = useTransition()

  const run = () =>
    startTransition(async () => {
      const form = new FormData()
      for (const [name, value] of params) form.set(name, value)
      const result = await send(action, form)
      if (result.status === 'ok') save(result.data)
      setState(result)
    })

  return (
    <Actions>
      <Button busy={pending} onClick={() => !pending && run()}>
        {children}
      </Button>
      <ActionStatus state={state} pending={pending} waiting="Menyiapkan berkas..." />
    </Actions>
  )
}

function save({ name, text }: ExportedFile) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' }))
  link.download = name
  link.click()
  // Peramban masih membacanya sebentar setelah diklik.
  setTimeout(() => URL.revokeObjectURL(link.href), 10_000)
}
