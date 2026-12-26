import type { Metadata } from 'next'
import { ButtonLink } from '@/components/panel/button'
import { PageTitle } from '@/components/panel/page-title'
import { getRoles } from '@/features/roles/queries'
import { RoleList } from '@/features/roles/role-list/role-list'
import { requireSession } from '@/server/auth/session'

export const metadata: Metadata = { title: 'Peran' }

export default async function RolesPage() {
  await requireSession('admin')
  return (
    <>
      <PageTitle
        aside={
          <ButtonLink href="/dashboard/peran/baru" prefetch={false} look="utama">
            Tambah peran
          </ButtonLink>
        }
      >
        Peran
      </PageTitle>
      <RoleList roles={await getRoles()} />
    </>
  )
}
