'use client'

import type { ReactNode } from 'react'
import css from './action-form.module.css'
import { Actions } from './actions'
import { Button } from './button'
import { classes } from './classes'
import { Form } from './form'
import { ActionStatus } from './status-line'
import type { useAction } from './use-action'

type ActionFormProps<Data> = ReturnType<typeof useAction<Data>> & {
  /** Tulisan tombolnya, dan kabar selama menunggu. */
  label: string
  waiting?: string
  /** Mengubah data yang sudah ada, jadi isiannya tidak dikosongkan setelah tersimpan. */
  editing?: boolean
  /** Tindakannya mengurangi atau menghapus sesuatu. */
  danger?: boolean
  /** Selebar tempatnya, untuk isian yang bersebelahan. */
  wide?: boolean
  /** Menampilkan tombol Batal, untuk form di dalam dialog. */
  onCancel?: () => void
  children: ReactNode
}

/** Form lengkap untuk satu tindakan: isian, tombol, dan kabar hasilnya. */
export const ActionForm = <Data,>({
  state,
  submit,
  pending,
  label,
  waiting,
  editing,
  danger,
  wide,
  onCancel,
  children,
}: ActionFormProps<Data>) => (
  <Form
    submit={submit}
    pending={pending}
    answer={state}
    done={state.status === 'ok' && !editing}
    className={classes(!wide && css.form)}
  >
    <div className={css.isian}>{children}</div>
    <Actions>
      <Button type="submit" look={danger ? 'bahaya' : 'utama'} busy={pending}>
        {label}
      </Button>
      {onCancel && <Button onClick={onCancel}>Batal</Button>}
      <ActionStatus state={state} pending={pending} waiting={waiting} />
    </Actions>
  </Form>
)

/** Keterangan salah untuk satu isian. */
export const errorOf = (state: ReturnType<typeof useAction>['state'], name: string) =>
  state.status === 'error' ? state.fields?.[name] : undefined
