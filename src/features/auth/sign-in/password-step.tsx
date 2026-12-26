import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/panel/button'
import { Field, PasswordField } from '@/components/panel/field'
import { Form } from '@/components/panel/form'
import type { StepProps } from './sign-in-screen'
import css from './sign-in-screen.module.css'
import { StatusText } from './status-text'

export function PasswordStep({ stage, pending, submit }: StepProps) {
  const [helping, setHelping] = useState(false)
  const password = useRef<HTMLInputElement>(null)

  // Yang salah ketik biasanya kata sandinya, jadi langsung siap diketik ulang.
  useEffect(() => {
    if (!stage.refused) return
    password.current?.focus()
    password.current?.select()
  }, [stage])

  return (
    <Form submit={submit} pending={pending} answer={stage} className={css.form}>
      <h1>Masuk</h1>
      <p className={css.antar}>Khusus pengurus HIMATIF UNINUS.</p>
      <div className={css.isian}>
        <Field
          name="email"
          label="Email"
          type="email"
          inputMode="email"
          autoComplete="username"
          placeholder="Tulis email Anda"
          error={stage.fields?.email}
        />
        <PasswordField
          ref={password}
          name="password"
          label="Kata sandi"
          autoComplete="current-password"
          placeholder="Tulis kata sandi"
          error={stage.fields?.password}
        />
      </div>
      <div className={css.aksi}>
        <Button type="submit" look="utama" busy={pending} className={css.kirim}>
          Masuk
        </Button>
        <Button
          look="teks"
          aria-expanded={helping}
          aria-controls="bantuan-masuk"
          onClick={() => setHelping(!helping)}
        >
          Lupa kata sandi?
        </Button>
      </div>
      <StatusText stage={stage} pending={pending} waiting="Memeriksa..." />
      <p id="bantuan-masuk" hidden={!helping} className={css.bantuan}>
        Hubungi Ketua Himpunan untuk mendapat kata sandi sementara. Akun Ketua sendiri dipulihkan
        oleh pengelola server.
      </p>
    </Form>
  )
}
