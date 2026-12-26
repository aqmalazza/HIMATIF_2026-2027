import { Status } from '@/components/panel/status'
import { Table } from '@/components/panel/table'
import { formatDate, formatMomentAlone } from '@/components/panel/time'
import type { getAccounts } from '../queries'
import { statusOf } from '../status'

type AccountListProps = { accounts: Awaited<ReturnType<typeof getAccounts>>; now: Date }

export const AccountList = ({ accounts, now }: AccountListProps) => (
  <Table
    label="Daftar akun"
    items={accounts}
    main={{
      label: 'Nama',
      title: ({ name, own }) => (own ? `${name} (Anda)` : name),
      note: ({ email }) => email,
      href: ({ id }) => `/dashboard/akun-pengurus/${id}`,
    }}
    columns={[
      { label: 'Peran', width: 'minmax(0, 1fr)', cell: ({ role }) => role.name },
      {
        label: 'Terakhir masuk',
        width: 'minmax(0, 1fr)',
        named: true,
        cell: ({ lastSignInAt }) =>
          lastSignInAt ? formatMomentAlone(lastSignInAt, now) : 'Belum pernah',
      },
      {
        label: 'Bertugas sampai',
        width: '10.5rem',
        named: true,
        cell: ({ endsOn }) => endsOn && formatDate(endsOn),
      },
      {
        label: 'Status',
        width: '10rem',
        corner: true,
        cell: (account) => {
          const { tone, label } = statusOf(account)
          return <Status tone={tone}>{label}</Status>
        },
      },
    ]}
  />
)
