'use client'

import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useRef, useTransition, type ComponentProps, type ReactNode } from 'react'
import { Button } from './button'
import { classes } from './classes'
import field from './field.module.css'
import css from './filters.module.css'
import { Icon } from './icon'
import { CURSOR } from './pager'

type FiltersProps = {
  /** Banyaknya yang cocok, misalnya "12 akun". */
  found: string
  children: ReactNode
}

/**
 * Saringan di atas sebuah daftar. Isinya disimpan di alamat halaman, jadi tetap ada setelah halaman
 * dimuat ulang atau dibagikan. Daftar di bawahnya meredup selama hasilnya diambil.
 */
export function Filters({ found, children }: FiltersProps) {
  const router = useRouter()
  const pathname = usePathname()
  const params = useSearchParams()
  const filtered = [...params.keys()].some((name) => name !== CURSOR)
  const [pending, startTransition] = useTransition()
  const form = useRef<HTMLFormElement>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  // Isian mengikuti alamatnya, misalnya setelah tombol kembali. Yang sedang diketik tidak diganggu.
  useEffect(() => {
    for (const field of fieldsOf(form.current!)) {
      if (field !== document.activeElement) field.value = params.get(field.name) ?? ''
    }
  }, [params])

  useEffect(() => () => clearTimeout(timer.current), [])

  function apply() {
    clearTimeout(timer.current)
    const query = new URLSearchParams()
    for (const { name, value } of fieldsOf(form.current!)) if (value) query.set(name, value)
    const address = query.size ? `${pathname}?${query}` : pathname
    startTransition(() => router.replace(address, { scroll: false }))
  }

  function clear() {
    const fields = fieldsOf(form.current!)
    for (const field of fields) field.value = ''
    fields[0]?.focus()
    apply()
  }

  return (
    <form
      ref={form}
      role="search"
      aria-busy={pending}
      onSubmit={(event) => {
        event.preventDefault()
        apply()
      }}
      // Pilihan langsung berlaku. Ketikan menunggu sebentar, supaya tidak dikirim per huruf.
      onChange={({ target }) => {
        clearTimeout(timer.current)
        if (target instanceof HTMLSelectElement) apply()
        else timer.current = setTimeout(apply, 350)
      }}
      className={css.saringan}
    >
      {children}
      {filtered && (
        <Button look="teks" onClick={clear}>
          Hapus saringan
        </Button>
      )}
      <p role="status">{found}</p>
    </form>
  )
}

const fieldsOf = (form: HTMLFormElement) => [
  ...form.querySelectorAll<HTMLInputElement | HTMLSelectElement>(':is(input, select)[name]'),
]

type SearchFilterProps = Omit<ComponentProps<'input'>, 'type'> & { label: string }

export function SearchFilter({ label, className, ...input }: SearchFilterProps) {
  const params = useSearchParams()
  return (
    <span className={classes(css.cari, className)}>
      <Icon name="search" />
      <input
        type="search"
        aria-label={label}
        placeholder={label}
        autoComplete="off"
        defaultValue={params.get(input.name ?? '') ?? ''}
        className={field.isi}
        {...input}
      />
    </span>
  )
}

type SelectFilterProps = ComponentProps<'select'> & { label: string }

/** Pilihan pertamanya bernilai kosong, yaitu keadaan tanpa saringan. */
export function SelectFilter({ label, className, ...select }: SelectFilterProps) {
  const params = useSearchParams()
  return (
    <select
      aria-label={label}
      defaultValue={params.get(select.name ?? '') ?? ''}
      className={classes(field.isi, field.pilihan, css.pilih, className)}
      {...select}
    />
  )
}

type DateFilterProps = Omit<ComponentProps<'input'>, 'type'> & { label: string }

export function DateFilter({ label, className, ...input }: DateFilterProps) {
  const params = useSearchParams()
  return (
    <label className={classes(field.isi, css.tanggal, className)}>
      {label}
      <input type="date" defaultValue={params.get(input.name ?? '') ?? ''} {...input} />
    </label>
  )
}

/** Saringan yang datang dari tautan di halaman lain, misalnya "Hanya Notulis". */
export function FixedFilter({ name, children }: { name: string; children: ReactNode }) {
  const params = useSearchParams()
  if (!params.has(name)) return null
  return (
    <span className={css.tetap}>
      {children}
      <input type="hidden" name={name} defaultValue={params.get(name)!} />
    </span>
  )
}
