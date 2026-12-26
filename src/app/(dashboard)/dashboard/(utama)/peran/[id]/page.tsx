import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ButtonLink } from '@/components/panel/button'
import { PageTitle } from '@/components/panel/page-title'
import { History } from '@/features/audit/history/history'
import { getHistory } from '@/features/audit/queries'
import { getRole } from '@/features/roles/queries'
import { DeleteRole } from '@/features/roles/role-editor/delete-role'
import { RoleAccounts } from '@/features/roles/role-editor/role-accounts'
import { RoleEditor } from '@/features/roles/role-editor/role-editor'
import { requireSession } from '@/server/auth/session'
import { menuPages } from '../../../menu'

export const metadata: Metadata = { title: 'Ubah peran' }

export default async function RolePage({ params }: PageProps<'/dashboard/peran/[id]'>) {
  await requireSession('admin')
  const role = await getRole((await params).id)
  if (!role) notFound()
  const { id, name, description, permissions, accounts } = role

  return (
    <>
      <PageTitle
        back={{ href: '/dashboard/peran', label: 'Peran' }}
        aside={
          <>
            <ButtonLink href={`/dashboard/peran/baru?salin=${id}`} prefetch={false}>
              Salin
            </ButtonLink>
            {accounts.length === 0 && <DeleteRole id={id} name={name} />}
          </>
        }
      >
        {name}
      </PageTitle>
      <RoleEditor pages={menuPages} role={{ id, name, description, permissions }}>
        <RoleAccounts accounts={accounts} />
        <History id={id} entries={await getHistory('role', id)} now={new Date()} />
      </RoleEditor>
    </>
  )
}
