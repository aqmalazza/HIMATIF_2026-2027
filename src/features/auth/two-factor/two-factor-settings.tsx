'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { ActionForm, errorOf } from '@/components/panel/action-form'
import { Button } from '@/components/panel/button'
import { Dialog } from '@/components/panel/dialog'
import { PasswordField } from '@/components/panel/field'
import { useAction } from '@/components/panel/use-action'
import { renewRecoveryCodes } from './actions'
import { RecoveryCodes } from './recovery-codes'
import css from './two-factor.module.css'
import { TwoFactorSetup } from './two-factor-setup'

type TwoFactorSettingsProps = {
  email: string
  /** Kode pemulihan yang belum terpakai, atau null jika kode dua langkahnya mati. */
  codesLeft: number | null
}

export function TwoFactorSettings({ email, codesLeft }: TwoFactorSettingsProps) {
  const [open, setOpen] = useState<'app' | 'codes' | null>(null)
  const router = useRouter()
  const on = codesLeft !== null

  function close() {
    setOpen(null)
    // Ditutup di tengah jalan berarti kode dua langkahnya mati, dan halaman ini harus menuliskannya.
    router.refresh()
  }

  return (
    <>
      <p className={css.keadaan}>
        {on ? `Menyala. Tersisa ${codesLeft} kode pemulihan.` : 'Belum menyala.'}
      </p>
      <div className={css.tombol}>
        <Button onClick={() => setOpen('app')}>
          {on ? 'Ganti aplikasi autentikator' : 'Pasang kode dua langkah'}
        </Button>
        {on && <Button onClick={() => setOpen('codes')}>Buat kode pemulihan baru</Button>}
      </div>
      {open === 'app' && (
        <Dialog title="Pasang aplikasi autentikator" onClose={close}>
          <TwoFactorSetup email={email} replacing={on} doneLabel="Selesai" onDone={close} />
        </Dialog>
      )}
      {open === 'codes' && (
        <Dialog title="Kode pemulihan baru" onClose={close}>
          <NewRecoveryCodes email={email} onDone={close} />
        </Dialog>
      )}
    </>
  )
}

function NewRecoveryCodes({ email, onDone }: { email: string; onDone: () => void }) {
  const action = useAction(renewRecoveryCodes)
  if (action.state.status === 'ok')
    return (
      <RecoveryCodes
        codes={action.state.data.recoveryCodes}
        email={email}
        doneLabel="Selesai"
        onDone={onDone}
      />
    )
  return (
    <ActionForm {...action} label="Buat kode baru" waiting="Membuat kode...">
      <input type="hidden" name="username" autoComplete="username" value={email} readOnly />
      <PasswordField
        name="password"
        label="Kata sandi Anda"
        autoComplete="current-password"
        hint="Kode pemulihan yang lama langsung tidak berlaku."
        error={errorOf(action.state, 'password')}
      />
    </ActionForm>
  )
}
