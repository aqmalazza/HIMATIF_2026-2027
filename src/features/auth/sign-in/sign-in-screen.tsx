'use client'

import { useActionState, useEffect, type ReactNode } from 'react'
import { send } from '@/components/panel/send'
import { signIn } from '../actions'
import { BusCard } from '../bus-card/bus-card'
import { submitCode } from '../two-factor/actions'
import { CodeStep } from './code-step'
import { PasswordStep } from './password-step'
import css from './sign-in-screen.module.css'

type View = 'password' | 'code' | 'open'

export type Stage = {
  view: View
  message?: string
  fields?: Record<string, string>
  /** Email, kata sandi, atau kodenya ditolak. */
  refused?: boolean
}

export type StepProps = {
  stage: Stage
  pending: boolean
  submit: (payload: FormData | 'restart') => void
}

/** Lampu di kartu menyala penuh dalam waktu ini, sementara dashboard mulai dimuat (milidetik). */
const LAMP = 700
const views = { done: 'open', code: 'code', restart: 'password' } as const

/** Langkah berikutnya, selalu menurut jawaban server. */
async function advance(stage: Stage, payload: FormData | 'restart'): Promise<Stage> {
  if (payload === 'restart') return { view: 'password' }
  const result = await send(stage.view === 'code' ? submitCode : signIn, payload)
  if (result.status === 'idle') return stage
  if (result.status === 'ok') return { view: views[result.data.step], message: result.message }
  const { message, fields } = result
  return { view: stage.view, message: fields ? undefined : message, fields, refused: !fields }
}

type SignInScreenProps = {
  header: ReactNode
  footer: ReactNode
  initialView: View
  /** Halaman yang dibuka setelah masuk. */
  to: string
}

export function SignInScreen({ header, footer, initialView, to }: SignInScreenProps) {
  const [stage, submit, pending] = useActionState(advance, { view: initialView })
  const { view, refused } = stage

  useEffect(() => {
    if (view !== 'open') return
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    // Dimuat penuh, supaya tidak ada sisa halaman dari akun sebelumnya di memori peramban.
    const timer = setTimeout(() => location.replace(to), calm ? 0 : LAMP)
    return () => clearTimeout(timer)
  }, [view, to])

  const status = pending ? 'checking' : view === 'open' ? 'open' : refused ? 'refused' : 'idle'
  const step = { stage, pending: pending || view === 'open', submit }
  return (
    <main className={css.masuk}>
      <section className={css.sisi}>
        {header}
        {view === 'code' ? <CodeStep {...step} /> : <PasswordStep {...step} />}
        {footer}
      </section>
      <BusCard status={status} />
    </main>
  )
}
