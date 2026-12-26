'use client'

import { useEffect, useState } from 'react'
import { Section } from '@/components/panel/section'
import type { SetupStep } from '@/server/auth/session'
import { ChangePassword } from '../my-account/change-password'
import { TwoFactorSetup } from '../two-factor/two-factor-setup'
import css from './setup-screen.module.css'

const openDashboard = () => location.replace('/dashboard')

type SetupScreenProps = {
  /** Yang belum selesai menurut server. Berkurang setiap satu langkah berhasil. */
  steps: SetupStep[]
  email: string
}

/** Langkah yang wajib diselesaikan sebelum dashboard terbuka (PRN-06, S-04). */
export function SetupScreen({ steps, email }: SetupScreenProps) {
  const [all] = useState(steps)
  const waiting = steps.includes('password')
  // Setelah kode dua langkah menyala, kode pemulihannya masih harus disimpan dulu.
  const finished = steps.length === 0 && !all.includes('two-factor')

  useEffect(() => {
    if (finished) openDashboard()
  }, [finished])

  return (
    <>
      {all.includes('password') && (
        <Section
          id="kata-sandi"
          title="Kata sandi baru"
          note="Kata sandi yang Anda pakai tadi hanya sementara. Buat yang hanya Anda ketahui."
        >
          {waiting ? (
            <ChangePassword email={email} currentLabel="Kata sandi sementara" />
          ) : (
            <p className={css.beres}>Sudah diganti.</p>
          )}
        </Section>
      )}
      {all.includes('two-factor') && (
        <Section
          id="dua-langkah"
          title="Kode dua langkah"
          note="Akun ini bisa membuka semua fitur, jadi masuknya memakai kata sandi dan kode dari HP Anda."
        >
          {waiting ? (
            <p className={css.nanti}>Terbuka setelah kata sandinya diganti.</p>
          ) : (
            <TwoFactorSetup email={email} doneLabel="Buka dashboard" onDone={openDashboard} />
          )}
        </Section>
      )}
    </>
  )
}
