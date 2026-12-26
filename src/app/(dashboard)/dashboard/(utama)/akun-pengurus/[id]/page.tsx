import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ButtonLink } from '@/components/panel/button'
import { PageTitle } from '@/components/panel/page-title'
import { Panel } from '@/components/panel/panel'
import { Split } from '@/components/panel/split'
import { isoDate } from '@/components/panel/time'
import { AccountActions } from '@/features/accounts/account-detail/account-actions'
import { AccountFacts } from '@/features/accounts/account-detail/account-facts'
import { EditAccount } from '@/features/accounts/account-detail/edit-account'
import { getAccount, getRoleOptions } from '@/features/accounts/queries'
import { History } from '@/features/audit/history/history'
import { getHistory } from '@/features/audit/queries'
import { appUrl } from '@/server/app-url'
import { requireSession } from '@/server/auth/session'

export const metadata: Metadata = { title: 'Akun pengurus' }

export default async function AccountPage({ params }: PageProps<'/dashboard/akun-pengurus/[id]'>) {
  await requireSession('admin')
  const account = await getAccount((await params).id)
  if (!account) notFound()
  const { id, name, email, role, active, endsOn, own, twoFactorEnabled } = account
  const now = new Date()
  return (
    <>
      <PageTitle
        back={{ href: '/dashboard/akun-pengurus', label: 'Akun pengurus' }}
        aside={
          own ? (
            <ButtonLink href="/dashboard/akun" prefetch={false}>
              Akun saya
            </ButtonLink>
          ) : (
            <AccountActions
              account={{ id, name, active, twoFactorEnabled }}
              address={appUrl('/asup').toString()}
            />
          )
        }
      >
        {name}
      </PageTitle>
      <Split aside={<AccountFacts account={account} now={now} />}>
        <Panel title="Data akun">
          <EditAccount
            account={{ id, name, email, role, endsOn }}
            // Peran dan masa tugas Ketua hanya berubah lewat serah jabatan (PRN-02).
            roles={own ? null : await getRoleOptions()}
            today={isoDate(now)}
          />
        </Panel>
        <History id={id} entries={await getHistory('account', id)} now={now} />
      </Split>
    </>
  )
}
