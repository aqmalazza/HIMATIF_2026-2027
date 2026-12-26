'use client'

import { useEffect, useState, type ReactNode } from 'react'
import { ActionForm } from './action-form'
import { Button } from './button'
import { Dialog } from './dialog'
import type { ServerAction } from './send'
import { useAction } from './use-action'

type ConfirmButtonProps = {
  /** Tulisan tombolnya, dan judul dialog yang muncul setelahnya. */
  label: string
  title: string
  action: ServerAction<undefined>
  /** Isian tersembunyi yang ikut dikirim, misalnya nomor datanya. */
  values: Record<string, string>
  confirmLabel?: string
  waiting?: string
  /** Tindakannya mengurangi atau menghapus sesuatu. */
  danger?: boolean
  /** Akibatnya, dan isian tambahan jika ada. */
  children: ReactNode
}

/** Tombol yang bertanya dulu lewat dialog sebelum tindakannya dijalankan. */
export function ConfirmButton({ label, title, danger, ...form }: ConfirmButtonProps) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button look={danger ? 'bahaya' : 'garis'} onClick={() => setOpen(true)}>
        {label}
      </Button>
      {open && (
        <Dialog title={title} onClose={() => setOpen(false)}>
          <Confirmation
            confirmLabel={label}
            {...form}
            danger={danger}
            onClose={() => setOpen(false)}
          />
        </Dialog>
      )}
    </>
  )
}

type ConfirmationProps = Omit<ConfirmButtonProps, 'label' | 'title' | 'confirmLabel'> & {
  confirmLabel: string
  onClose: () => void
}

function Confirmation({
  action,
  values,
  confirmLabel,
  waiting,
  danger,
  children,
  onClose,
}: ConfirmationProps) {
  const form = useAction(action)
  const finished = form.state.status === 'ok'

  useEffect(() => {
    if (finished) onClose()
  }, [finished, onClose])

  return (
    <ActionForm {...form} label={confirmLabel} waiting={waiting} danger={danger} onCancel={onClose}>
      {Object.entries(values).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} readOnly />
      ))}
      {children}
    </ActionForm>
  )
}
