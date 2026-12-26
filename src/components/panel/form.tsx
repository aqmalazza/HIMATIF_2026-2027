'use client'

import { startTransition, useEffect, useRef, type ComponentProps } from 'react'

type FormProps = Omit<ComponentProps<'form'>, 'action' | 'ref'> & {
  submit: (form: FormData) => void
  pending: boolean
  /** Berganti setiap ada jawaban dari server. Isian pertama yang salah lalu mendapat fokus. */
  answer: unknown
  /** Sudah berhasil, jadi isiannya dikosongkan. */
  done?: boolean
}

/**
 * Form yang dikirim lewat tindakan server. Berbeda dengan bawaan React, isiannya tidak dikosongkan
 * saat ditolak, dan klik kedua saat masih menunggu diabaikan.
 */
export function Form({ submit, pending, answer, done, ...props }: FormProps) {
  const form = useRef<HTMLFormElement>(null)

  useEffect(() => {
    if (done) form.current?.reset()
    else form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
  }, [answer, done])

  return (
    <form
      noValidate
      {...props}
      ref={form}
      action={submit}
      onSubmit={(event) => {
        event.preventDefault()
        if (pending) return
        const { submitter } = event.nativeEvent as SubmitEvent
        const data = new FormData(event.currentTarget, submitter)
        startTransition(() => submit(data))
      }}
    />
  )
}
