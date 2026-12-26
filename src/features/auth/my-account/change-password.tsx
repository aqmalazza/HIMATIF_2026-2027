'use client'

import { ActionForm, errorOf } from '@/components/panel/action-form'
import { PasswordField } from '@/components/panel/field'
import { useAction } from '@/components/panel/use-action'
import { changePassword } from '../actions'

type ChangePasswordProps = { email: string; currentLabel?: string }

export function ChangePassword({ email, currentLabel }: ChangePasswordProps) {
  const action = useAction(changePassword)
  return (
    <ActionForm {...action} label="Ganti kata sandi">
      {/* Supaya pengelola kata sandi memperbarui akun yang tepat. */}
      <input type="hidden" name="username" autoComplete="username" value={email} readOnly />
      <PasswordField
        name="current"
        label={currentLabel ?? 'Kata sandi sekarang'}
        autoComplete="current-password"
        error={errorOf(action.state, 'current')}
      />
      <PasswordField
        name="next"
        label="Kata sandi baru"
        autoComplete="new-password"
        hint="Paling sedikit 15 karakter. Kalimat pendek lebih mudah diingat dan lebih aman."
        error={errorOf(action.state, 'next')}
      />
    </ActionForm>
  )
}
