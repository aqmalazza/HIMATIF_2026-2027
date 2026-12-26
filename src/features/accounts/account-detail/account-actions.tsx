'use client'

import { useState } from 'react'
import { ActionForm, errorOf } from '@/components/panel/action-form'
import { Button } from '@/components/panel/button'
import { Checkbox } from '@/components/panel/checkbox'
import { ConfirmButton } from '@/components/panel/confirm-button'
import { Dialog } from '@/components/panel/dialog'
import { PasswordField } from '@/components/panel/field'
import { useAction } from '@/components/panel/use-action'
import { activateAccount, deactivateAccount, resetPassword } from '../actions'
import type { Account } from '../queries'
import { TemporaryPassword } from '../temporary-password/temporary-password'

type AccountActionsProps = {
  account: Pick<Account, 'id' | 'name' | 'active' | 'twoFactorEnabled'>
  address: string
}

export function AccountActions({ account, address }: AccountActionsProps) {
  const { id, name, active } = account
  if (!active)
    return (
      <ConfirmButton
        label="Aktifkan lagi"
        title="Aktifkan akun?"
        action={activateAccount}
        values={{ id }}
        waiting="Mengaktifkan..."
      >
        <p>{name} bisa masuk lagi dengan kata sandinya yang terakhir.</p>
      </ConfirmButton>
    )
  return (
    <>
      <ResetPassword account={account} address={address} />
      <ConfirmButton
        label="Nonaktifkan"
        title="Nonaktifkan akun?"
        action={deactivateAccount}
        values={{ id }}
        waiting="Menonaktifkan..."
        danger
      >
        <p>
          {name} langsung keluar dari semua perangkat dan tidak bisa masuk lagi. Akun dan riwayatnya
          tetap tersimpan, dan bisa diaktifkan lagi.
        </p>
      </ConfirmButton>
    </>
  )
}

function ResetPassword(props: AccountActionsProps) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button onClick={() => setOpen(true)}>Atur ulang kata sandi</Button>
      {open && <ResetPasswordDialog {...props} onClose={() => setOpen(false)} />}
    </>
  )
}

function ResetPasswordDialog({
  account: { id, name, twoFactorEnabled },
  address,
  onClose,
}: AccountActionsProps & { onClose: () => void }) {
  const action = useAction(resetPassword)
  const { state } = action
  if (state.status === 'ok')
    return (
      <Dialog title="Kata sandi sementara" onClose={onClose}>
        <TemporaryPassword access={state.data} address={address} onDone={onClose} />
      </Dialog>
    )
  return (
    <Dialog title="Atur ulang kata sandi?" onClose={onClose}>
      <ActionForm
        {...action}
        label="Buat kata sandi sementara"
        waiting="Membuat kata sandi..."
        onCancel={onClose}
      >
        <input type="hidden" name="id" value={id} readOnly />
        <p>
          Kata sandi {name} yang sekarang langsung tidak berlaku, dan semua perangkatnya keluar.
        </p>
        {twoFactorEnabled && (
          <Checkbox name="removeTwoFactor">
            Matikan juga kode dua langkahnya, karena HP-nya hilang
          </Checkbox>
        )}
        <PasswordField
          name="password"
          label="Kata sandi Anda"
          autoComplete="current-password"
          error={errorOf(state, 'password')}
        />
      </ActionForm>
    </Dialog>
  )
}
