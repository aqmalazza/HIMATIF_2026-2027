import { Details } from '@/components/panel/details'
import { Panel } from '@/components/panel/panel'
import { Status } from '@/components/panel/status'
import { formatDate, formatMoment, formatMomentAlone } from '@/components/panel/time'
import type { Account } from '../queries'
import { statusOf } from '../status'

export function AccountFacts({ account, now }: { account: Account; now: Date }) {
  const { tone, label } = statusOf(account)
  const { lastSignInAt, twoFactorEnabled, devices, temporaryUntil, createdAt } = account
  const facts = [
    { label: 'Status', value: <Status tone={tone}>{label}</Status> },
    {
      label: 'Terakhir masuk',
      value: lastSignInAt ? formatMomentAlone(lastSignInAt, now) : 'Belum pernah',
    },
    { label: 'Perangkat masuk', value: devices },
    { label: 'Kode dua langkah', value: twoFactorEnabled ? 'Menyala' : 'Mati' },
    { label: 'Dibuat', value: formatDate(createdAt) },
  ]
  if (temporaryUntil)
    facts.push({
      label: 'Kata sandi sementara',
      value: `Sampai ${formatMoment(temporaryUntil, now)}`,
    })
  return (
    <Panel title="Keadaan akun">
      <Details items={facts} />
    </Panel>
  )
}
