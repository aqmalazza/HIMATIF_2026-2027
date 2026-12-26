'use client'

import { useId, useState, type ComponentProps, type ReactNode } from 'react'
import { classes } from './classes'
import css from './field.module.css'

type FrameProps = { label: string; error?: string; hint?: string }
type Link = { id: string; 'aria-invalid'?: true; 'aria-describedby'?: string }

/** Label, petunjuk, dan keterangan salah di sekitar satu isian, beserta penghubungnya. */
function Frame({
  label,
  error,
  hint,
  children,
}: FrameProps & { children: (link: Link) => ReactNode }) {
  const id = useId()
  const notes = [hint && `${id}-petunjuk`, error && `${id}-salah`].filter(Boolean).join(' ')
  return (
    <div className={css.kolom}>
      <label htmlFor={id}>{label}</label>
      <div className={css.bingkai}>
        {children({
          id,
          'aria-invalid': error ? true : undefined,
          'aria-describedby': notes || undefined,
        })}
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

/** Dua isian bersebelahan di layar lebar. */
export const FieldPair = ({ children }: { children: ReactNode }) => (
  <div className={css.sebelahan}>{children}</div>
)

type FieldProps = Omit<ComponentProps<'input'>, 'id' | 'name'> &
  FrameProps & {
    name: string
    /** Tombol di ujung kanan isian. */
    children?: ReactNode
  }

/** Satu baris isian: teks, email, tanggal, dan sejenisnya. */
export const Field = ({ label, error, hint, children, className, ...input }: FieldProps) => (
  <Frame label={label} error={error} hint={hint}>
    {(link) => (
      <>
        <input type="text" {...link} {...input} className={classes(css.isi, className)} />
        {children}
      </>
    )}
  </Frame>
)

type SelectFieldProps = Omit<ComponentProps<'select'>, 'id' | 'name'> &
  FrameProps & { name: string; children: ReactNode }

/** Satu pilihan dari daftar. `children` berisi <option>. */
export const SelectField = ({ label, error, hint, className, ...select }: SelectFieldProps) => (
  <Frame label={label} error={error} hint={hint}>
    {(link) => (
      <select {...link} {...select} className={classes(css.isi, css.pilihan, className)} />
    )}
  </Frame>
)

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
