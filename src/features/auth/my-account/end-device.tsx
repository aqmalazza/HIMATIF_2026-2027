'use client'

import { Button } from '@/components/panel/button'
import { Form } from '@/components/panel/form'
import { ActionStatus } from '@/components/panel/status-line'
import { useAction } from '@/components/panel/use-action'
import { endOtherSessions, endSession } from '../actions'
import css from './devices.module.css'

/** Setelah berhasil, barisnya hilang bersama tombolnya. Jadi yang ditulis hanya kegagalannya. */
export function EndDevice({ id, name }: { id: string; name: string }) {
  const { state, submit, pending } = useAction(endSession)
  return (
    <Form submit={submit} pending={pending} answer={state}>
      <input type="hidden" name="id" value={id} />
      <Button type="submit" busy={pending} aria-label={`Keluarkan ${name}`}>
        {pending ? 'Mengeluarkan...' : 'Keluarkan'}
      </Button>
      {state.status === 'error' && <ActionStatus state={state} pending={pending} />}
    </Form>
  )
}

export function EndOtherDevices() {
  const { state, submit, pending } = useAction(endOtherSessions)
  return (
    <Form submit={submit} pending={pending} answer={state} className={css.semua}>
      <Button type="submit" busy={pending}>
        Keluarkan semua perangkat lain
      </Button>
      <ActionStatus state={state} pending={pending} waiting="Mengeluarkan..." />
    </Form>
  )
}
