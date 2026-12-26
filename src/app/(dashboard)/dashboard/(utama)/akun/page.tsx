import type { Metadata } from 'next'
import { PageTitle } from '@/components/panel/page-title'
import { Section } from '@/components/panel/section'
import { ChangePassword } from '@/features/auth/my-account/change-password'
import { Devices } from '@/features/auth/my-account/devices'
import { countRecoveryCodes, getDevices } from '@/features/auth/queries'
import { TwoFactorSettings } from '@/features/auth/two-factor/two-factor-settings'
import { requireSession } from '@/server/auth/session'

export const metadata: Metadata = { title: 'Akun saya' }

export default async function AccountPage() {
  const { user } = await requireSession()
  const [devices, codesLeft] = await Promise.all([getDevices(), countRecoveryCodes()])

  return (
    <>
      <PageTitle aside={user.email}>Akun saya</PageTitle>
      <Section
        id="perangkat"
        title="Perangkat"
        note="Jika ada yang tidak Anda kenal, keluarkan, lalu ganti kata sandi."
      >
        <Devices devices={devices} now={new Date()} />
      </Section>
      <Section
        id="dua-langkah"
        title="Kode dua langkah"
        note="Masuk juga membutuhkan kode dari aplikasi di HP Anda."
      >
        <TwoFactorSettings email={user.email} codesLeft={codesLeft} />
      </Section>
      <Section
        id="kata-sandi"
        title="Kata sandi"
        note="Setelah diganti, perangkat lain langsung dikeluarkan."
      >
        <ChangePassword email={user.email} />
      </Section>
    </>
  )
}
