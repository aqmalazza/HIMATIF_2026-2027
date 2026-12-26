'use client'

import { ActionForm, errorOf } from '@/components/panel/action-form'
import { Field, PasswordField } from '@/components/panel/field'
import { useAction } from '@/components/panel/use-action'
import { finishTwoFactor, startTwoFactor } from './actions'
import { RecoveryCodes } from './recovery-codes'
import css from './two-factor.module.css'

type TwoFactorSetupProps = {
  email: string
  /** Mengganti aplikasi yang sudah terpasang. */
  replacing?: boolean
  /** Tombol terakhir, setelah kode pemulihannya disimpan. */
  doneLabel: string
  onDone: () => void
}

/** Memasang aplikasi autentikator: kata sandi, kode QR, lalu kode pemulihan (MSK-07). */
export function TwoFactorSetup({ email, replacing, doneLabel, onDone }: TwoFactorSetupProps) {
  const start = useAction(startTwoFactor)
  const finish = useAction(finishTwoFactor)

  if (start.state.status !== 'ok')
    return (
      <ActionForm {...start} label="Lanjut" waiting="Menyiapkan kode QR...">
        <input type="hidden" name="username" autoComplete="username" value={email} readOnly />
        <PasswordField
          name="password"
          label="Kata sandi Anda"
          autoComplete="current-password"
          hint={
            replacing
              ? 'Setelah ini aplikasi yang lama tidak berlaku, jadi selesaikan sampai akhir.'
              : 'Diminta sekali lagi untuk memastikan ini benar Anda.'
          }
          error={errorOf(start.state, 'password')}
        />
      </ActionForm>
    )

  const { qr, uri, key, recoveryCodes } = start.state.data
  if (finish.state.status === 'ok')
    return (
      <RecoveryCodes codes={recoveryCodes} email={email} doneLabel={doneLabel} onDone={onDone} />
    )

  return (
    <div className={css.pasang}>
      <div>
        <svg
          viewBox={`-3 -3 ${qr.size + 6} ${qr.size + 6}`}
          role="img"
          aria-label="Kode QR untuk aplikasi autentikator"
          className={css.qr}
        >
          <path d={qr.path} />
        </svg>
        <a href={uri} className={css.buka}>
          Buka di aplikasi autentikator
        </a>
      </div>
      <div>
        <ol className={css.langkah}>
          <li>
            Pasang aplikasi autentikator di HP, misalnya Google Authenticator atau Microsoft
            Authenticator.
          </li>
          <li>Pindai kode QR ini dari aplikasi itu.</li>
          <li>Ketik enam angka yang tampil di aplikasi.</li>
        </ol>
        <details className={css.kunci}>
          <summary>Kode QR tidak bisa dipindai?</summary>
          <p>Pilih memasukkan kunci di aplikasinya, lalu ketik:</p>
          <code>{key.match(/.{1,4}/g)?.join(' ')}</code>
        </details>
        <ActionForm {...finish} label="Nyalakan" waiting="Memeriksa kode...">
          <Field
            name="code"
            label="Kode dari aplikasi"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={7}
            placeholder="000000"
            error={errorOf(finish.state, 'code')}
          />
        </ActionForm>
      </div>
    </div>
  )
}
