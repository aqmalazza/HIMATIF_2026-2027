import type { Metadata } from 'next'
import { Facts } from '@/components/panel/facts'
import { PageTitle } from '@/components/panel/page-title'
import { Section } from '@/components/panel/section'
import { formatDay, formatMoment, greeting } from '@/components/panel/time'
import {
  countFailedSignIns,
  countRecoveryCodes,
  getDevices,
  getPreviousSignIn,
} from '@/features/auth/queries'
import { Upcoming } from '@/features/overview/upcoming'
import { requireSession } from '@/server/auth/session'
import css from './page.module.css'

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
  const lastSeen = previous && `Terakhir masuk ${formatMoment(previous.at, now)}`

  return (
    <>
      <PageTitle
        aside={
          <p>
            {formatDay(now)}
            <br />
            {previous
              ? [lastSeen, previous.device].filter(Boolean).join(', ')
              : 'Pertama kali masuk'}
          </p>
        }
      >
        {greeting(now)}, {firstName}
      </PageTitle>
      <Facts
        items={[
          {
            label: 'Perangkat masuk',
            value: devices.length,
            note: devices.length > 1 ? 'keluarkan yang tidak Anda kenal' : devices[0]?.name,
            href: '/dashboard/akun#perangkat',
          },
          {
            label: 'Kode pemulihan',
            value: codesLeft ?? 0,
            note: codesLeft === null ? 'kode dua langkah belum menyala' : 'belum terpakai',
            href: '/dashboard/akun#dua-langkah',
          },
          {
            label: 'Gagal masuk',
            value: failures,
            note: 'ke akun Anda, tujuh hari terakhir',
            href: '/dashboard/akun#kata-sandi',
          },
        ]}
      />
      <div className={css.berikutnya}>
        <Section
          id="berikutnya"
          title="Fitur berikutnya"
          note="Menu di atas bertambah setiap kali satu fitur selesai."
        >
          <Upcoming />
        </Section>
      </div>
    </>
  )
}
