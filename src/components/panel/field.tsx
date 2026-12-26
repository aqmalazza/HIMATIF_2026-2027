'use client'

import { useId, useState, type ComponentProps, type ReactNode } from 'react'
import { classes } from './classes'
import css from './field.module.css'

type FieldProps = Omit<ComponentProps<'input'>, 'id' | 'name'> & {
  name: string
  label: string
  error?: string
  hint?: string
  /** Tombol di ujung kanan isian. */
  children?: ReactNode
}

/** Satu isian dengan label, petunjuk, dan keterangan salahnya. */
export function Field({
  name,
  label,
  error,
  hint,
  children,
  className,
  type = 'text',
  ...input
}: FieldProps) {
  const id = useId()
  const notes = [hint && `${id}-petunjuk`, error && `${id}-salah`].filter(Boolean).join(' ')
  return (
    <div className={css.kolom}>
      <label htmlFor={id}>{label}</label>
      <div className={css.bingkai}>
        <input
          id={id}
          name={name}
          type={type}
          aria-invalid={error ? true : undefined}
          aria-describedby={notes || undefined}
          className={classes(css.isi, className)}
          {...input}
        />
        {children}
      </div>
      {hint && (
        <p id={`${id}-petunjuk`} className={css.petunjuk}>
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-salah`} className={css.salah}>
          {error}
        </p>
      )}
    </div>
  )
}

/** Isian kata sandi yang bisa ditampilkan, supaya salah ketik mudah terlihat (MSK-04). */
export function PasswordField(props: Omit<FieldProps, 'type' | 'children'>) {
  const [shown, setShown] = useState(false)
  return (
    <Field
      {...props}
      type={shown ? 'text' : 'password'}
      autoCapitalize="none"
      spellCheck={false}
      className={classes(css.sandi, props.className)}
    >
      <button
        type="button"
        aria-pressed={shown}
        aria-label={`Tampilkan ${props.label.toLowerCase()}`}
        onClick={() => setShown(!shown)}
        className={css.lihat}
      >
        {shown ? 'Sembunyikan' : 'Tampilkan'}
      </button>
    </Field>
  )
}
