import type { Metadata } from 'next'
import { Facts } from '@/components/panel/facts'
import { PageTitle } from '@/components/panel/page-title'
import { formatDay, formatMoment, greeting } from '@/components/panel/time'
import {
  countFailedSignIns,
  countRecoveryCodes,
  getDevices,
  getPreviousSignIn,
} from '@/features/auth/queries'
import { requireSession } from '@/server/auth/session'

export const metadata: Metadata = { title: 'Ringkasan' }

export default async function OverviewPage() {
  const { user } = await requireSession()
  const [devices, codesLeft, failures, previous] = await Promise.all([
    getDevices(),
    countRecoveryCodes(),
    countFailedSignIns(),
    getPreviousSignIn(),
  ])
  const now = new Date()
  const firstName = user.name.replace('[CONTOH]', '').trim().split(/\s+/)[0]

  return (
    <>
      <PageTitle aside={formatDay(now)}>
        {greeting(now)}, {firstName}
      </PageTitle>
      <Facts
        items={[
          {
            label: 'Perangkat masuk',
            value: devices.length,
            note: previous
              ? `Terakhir masuk ${formatMoment(previous.at, now)}`
              : 'Pertama kali masuk',
            href: '/dashboard/akun#perangkat',
          },
          {
            label: 'Kode pemulihan',
            value: codesLeft ?? 0,
            note: codesLeft === null ? 'Kode dua langkah belum menyala' : 'Belum terpakai',
            href: '/dashboard/akun#dua-langkah',
          },
          {
            label: 'Gagal masuk',
            value: failures,
            note: 'Tujuh hari terakhir',
            href: '/dashboard/akun#kata-sandi',
          },
        ]}
      />
    </>
  )
}
