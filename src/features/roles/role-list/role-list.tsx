import { Table } from '@/components/panel/table'
import { allPermissions, featureList } from '@/server/auth/permissions'
import type { getRoles } from '../queries'

type Role = Awaited<ReturnType<typeof getRoles>>[number]

/** Fitur yang bisa dibuka sebuah peran, misalnya "Berita, Notulensi". */
function openFeatures({ isAdmin, permissions }: Role) {
  if (isAdmin) return 'Semua fitur'
  if (permissions.length === allPermissions.length) return 'Semua yang bisa dibagikan'
  const labels = featureList
    .filter(({ name }) => permissions.includes(`${name}.view`))
    .map(({ label }) => label)
  return labels.join(', ') || 'Hanya Ringkasan'
}

export const RoleList = ({ roles }: { roles: Role[] }) => (
  <Table
    label="Daftar peran"
    items={roles}
    main={{
      label: 'Peran',
      title: ({ name }) => name,
      note: ({ description }) => description,
      href: ({ id, isAdmin }) => (isAdmin ? undefined : `/dashboard/peran/${id}`),
    }}
    columns={[
      { label: 'Bisa membuka', width: 'minmax(0, 1.4fr)', cell: openFeatures },
      {
        label: 'Dipakai',
        width: '7rem',
        corner: true,
        cell: ({ accounts }) => (accounts ? `${accounts} akun` : 'Belum'),
      },
    ]}
  />
)
