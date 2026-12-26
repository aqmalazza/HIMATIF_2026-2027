'use client'

import { useState } from 'react'
import { ActionForm } from '@/components/panel/action-form'
import { Button, ButtonLink } from '@/components/panel/button'
import { Dialog } from '@/components/panel/dialog'
import { useAction } from '@/components/panel/use-action'
import { AccountFields } from '../account-fields'
import { addAccount } from '../actions'
import type { RoleOption } from '../queries'
import { TemporaryPassword } from '../temporary-password/temporary-password'
import css from './new-account.module.css'

type NewAccountProps = { roles: RoleOption[]; today: string; address: string }

export function NewAccount(props: NewAccountProps) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button look="utama" onClick={() => setOpen(true)}>
        Tambah akun
      </Button>
      {open && <NewAccountDialog {...props} onClose={() => setOpen(false)} />}
    </>
  )
}

function NewAccountDialog({
  roles,
  today,
  address,
  onClose,
}: NewAccountProps & { onClose: () => void }) {
  const action = useAction(addAccount)
  const { state } = action
  if (state.status === 'ok')
    return (
      <Dialog title="Akun sudah dibuat" onClose={onClose}>
        <TemporaryPassword access={state.data} address={address} onDone={onClose} />
      </Dialog>
    )
  return (
    <Dialog title="Tambah akun" onClose={onClose}>
      {roles.length > 0 ? (
        <ActionForm
          {...action}
          wide
          label="Tambah akun"
          waiting="Membuat akun..."
          onCancel={onClose}
        >
          <AccountFields state={state} roles={roles} today={today} />
        </ActionForm>
      ) : (
        <div className={css.kosong}>
          <p>Hak sebuah akun mengikuti perannya, dan belum ada peran selain Admin.</p>
          <ButtonLink href="/dashboard/peran/baru" prefetch={false} look="utama">
            Tambah peran
          </ButtonLink>
        </div>
      )}
    </Dialog>
  )
}
