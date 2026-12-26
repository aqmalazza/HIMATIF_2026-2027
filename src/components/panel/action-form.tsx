'use client'

import type { ReactNode } from 'react'
import css from './action-form.module.css'
import { Button } from './button'
import { Form } from './form'
import { ActionStatus } from './status-line'
import type { useAction } from './use-action'

type ActionFormProps<Data> = ReturnType<typeof useAction<Data>> & {
  /** Tulisan tombolnya, dan kabar selama menunggu. */
  label: string
  waiting?: string
  children: ReactNode
}

/** Form lengkap untuk satu tindakan: isian, tombol, dan kabar hasilnya. */
export const ActionForm = <Data,>({
  state,
  submit,
  pending,
  label,
  waiting,
  children,
}: ActionFormProps<Data>) => (
  <Form
    submit={submit}
    pending={pending}
    answer={state}
    done={state.status === 'ok'}
    className={css.form}
  >
    <div className={css.isian}>{children}</div>
    <Button type="submit" look="utama" busy={pending}>
      {label}
    </Button>
    <ActionStatus state={state} pending={pending} waiting={waiting} />
  </Form>
)

/** Keterangan salah untuk satu isian. */
export const errorOf = (state: ReturnType<typeof useAction>['state'], name: string) =>
  state.status === 'error' ? state.fields?.[name] : undefined
