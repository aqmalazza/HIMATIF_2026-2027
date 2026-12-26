import type { Metadata } from 'next'
import { PageTitle } from '@/components/panel/page-title'
import { getRole } from '@/features/roles/queries'
import { RoleEditor } from '@/features/roles/role-editor/role-editor'
import { requireSession } from '@/server/auth/session'
import { menuPages } from '../../../menu'

export const metadata: Metadata = { title: 'Tambah peran' }

/** `salin` berisi nomor peran yang isinya disalin. */
type NewRolePageProps = { searchParams: Promise<{ salin?: string | string[] }> }

export default async function NewRolePage({ searchParams }: NewRolePageProps) {
  await requireSession('admin')
  const source = await getRole((await searchParams).salin)
  return (
    <>
      <PageTitle back={{ href: '/dashboard/peran', label: 'Peran' }}>Tambah peran</PageTitle>
      <RoleEditor
        pages={menuPages}
        role={
          source
            ? {
                name: `${source.name} (salinan)`.slice(0, 60),
                description: source.description,
                permissions: source.permissions,
              }
            : undefined
        }
      />
    </>
  )
}
