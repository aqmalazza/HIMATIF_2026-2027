import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/panel/button'
import { Field } from '@/components/panel/field'
import { Form } from '@/components/panel/form'
import type { StepProps } from './sign-in-screen'
import css from './sign-in-screen.module.css'
import { StatusText } from './status-text'

const ways = {
  app: {
    intro: 'Buka aplikasi autentikator di HP Anda, lalu ketik enam angka yang tampil.',
    label: 'Kode dari aplikasi',
    other: 'Pakai kode pemulihan',
    input: { inputMode: 'numeric', autoComplete: 'one-time-code', placeholder: '000000' },
  },
  recovery: {
    intro: 'Ketik salah satu kode pemulihan yang Anda simpan. Setiap kode hanya berlaku sekali.',
    label: 'Kode pemulihan',
    other: 'Pakai kode dari aplikasi',
    input: { autoComplete: 'off', autoCapitalize: 'none', placeholder: 'xxxxx-xxxxx' },
  },
} as const

export function CodeStep({ stage, pending, submit }: StepProps) {
  const [kind, setKind] = useState<keyof typeof ways>('app')
  const code = useRef<HTMLInputElement>(null)
  const { intro, label, other, input } = ways[kind]

  // Juga saat langkah ini baru terbuka atau caranya diganti, supaya kodenya langsung bisa diketik.
  useEffect(() => {
    code.current?.focus()
    code.current?.select()
  }, [stage, kind])

  return (
    <Form submit={submit} pending={pending} answer={stage} className={css.form}>
      <h1>Kode dua langkah</h1>
      <p className={css.antar}>{intro}</p>
      <div className={css.isian}>
        <input type="hidden" name="kind" value={kind} />
        <Field
          key={kind}
          ref={code}
          name="code"
          label={label}
          spellCheck={false}
          maxLength={20}
          className={css.kode}
          error={stage.fields?.code}
          // Enam angka sudah lengkap, jadi tidak perlu menekan tombol lagi.
          onChange={({ currentTarget }) => {
            const complete = kind === 'app' && /^\d{6}$/.test(currentTarget.value)
            if (complete) currentTarget.form?.requestSubmit()
          }}
          {...input}
        />
      </div>
      <div className={css.aksi}>
        <Button type="submit" look="utama" busy={pending} className={css.kirim}>
          Lanjut
        </Button>
        <Button look="teks" onClick={() => setKind(kind === 'app' ? 'recovery' : 'app')}>
          {other}
        </Button>
      </div>
      <StatusText stage={stage} pending={pending} waiting="Memeriksa kode..." />
    </Form>
  )
}
