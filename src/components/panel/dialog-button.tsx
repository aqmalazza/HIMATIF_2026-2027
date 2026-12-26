'use client'

import { useEffect, useState, type ComponentProps, type ReactNode } from 'react'
import type { ActionState } from '@/server/action/state'
import { ActionForm } from './action-form'
import { Button } from './button'
import { Dialog } from './dialog'
import css from './dialog-button.module.css'
import type { ServerAction } from './send'
import { useAction } from './use-action'

type DialogButtonProps = Pick<ComponentProps<typeof Button>, 'look'> & {
  /** Tulisan tombolnya, dan judul dialog yang muncul setelahnya. */
  label: string
  title: string
  /** Nama datanya, supaya pembaca layar membedakan tombol yang sama di setiap baris. */
  about?: string
  action: ServerAction<undefined>
  /** Isian tersembunyi yang ikut dikirim, misalnya nomor datanya. */
  values?: Record<string, string>
  /** Tulisan tombol di dalam dialognya, jika berbeda dari tombol pembukanya. */
  submitLabel?: string
  waiting?: string
  /** Tindakannya mengurangi atau menghapus sesuatu. */
  danger?: boolean
  wide?: boolean
  /** Akibat tindakannya, atau isian yang membaca keterangan salah dari jawabannya. */
  children: ReactNode | ((state: ActionState) => ReactNode)
  /** Di bawah formnya, misalnya tombol untuk menghapus data yang sedang diubah. */
  footer?: ReactNode
}

/** Tombol yang membuka form pendek di dalam dialog. Dialognya tertutup sendiri setelah berhasil. */
export function DialogButton({ label, title, about, look, ...form }: DialogButtonProps) {
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)
  return (
    <>
      <Button
        look={look ?? (form.danger ? 'bahaya' : 'garis')}
        aria-label={about && `${label} ${about}`}
        onClick={() => setOpen(true)}
      >
        {label}
      </Button>
      {open && (
        <Dialog title={title} onClose={close}>
          <DialogForm submitLabel={label} {...form} onClose={close} />
        </Dialog>
      )}
    </>
  )
}

type DialogFormProps = Omit<DialogButtonProps, 'label' | 'title' | 'about' | 'look'> & {
  submitLabel: string
  onClose: () => void
}

function DialogForm({
  action,
  values = {},
  submitLabel,
  children,
  footer,
  onClose,
  ...looks
}: DialogFormProps) {
  const form = useAction(action)
  const finished = form.state.status === 'ok'

  useEffect(() => {
    if (finished) onClose()
  }, [finished, onClose])

  return (
    <>
      <ActionForm {...form} {...looks} label={submitLabel} onCancel={onClose}>
        {Object.entries(values).map(([name, value]) => (
          <input key={name} type="hidden" name={name} value={value} readOnly />
        ))}
        {typeof children === 'function' ? children(form.state) : children}
      </ActionForm>
      {footer && <footer className={css.kaki}>{footer}</footer>}
    </>
  )
}
