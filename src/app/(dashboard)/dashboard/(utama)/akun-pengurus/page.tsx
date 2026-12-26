import type { Metadata } from 'next'
import { Empty } from '@/components/panel/empty'
import { PageTitle } from '@/components/panel/page-title'
import { isoDate } from '@/components/panel/time'
import { AccountList } from '@/features/accounts/account-list/account-list'
import { AccountSearch } from '@/features/accounts/account-list/account-search'
import { NewAccount } from '@/features/accounts/account-list/new-account'
import { getAccounts, getRoleOptions } from '@/features/accounts/queries'
import { accountFilters } from '@/features/accounts/schema'
import { appUrl } from '@/server/app-url'
import { requireSession } from '@/server/auth/session'

export const metadata: Metadata = { title: 'Akun pengurus' }

export default async function AccountsPage({
  searchParams,
}: PageProps<'/dashboard/akun-pengurus'>) {
  await requireSession('admin')
  const filters = accountFilters.parse(await searchParams)
  const [accounts, roles] = await Promise.all([getAccounts(filters), getRoleOptions()])
  const now = new Date()
  return (
    <>
      <PageTitle
        aside={
          <NewAccount roles={roles} today={isoDate(now)} address={appUrl('/asup').toString()} />
        }
      >
        Akun pengurus
      </PageTitle>
      <AccountSearch roles={roles} found={accounts.length} />
      {accounts.length > 0 ? (
        <AccountList accounts={accounts} now={now} />
      ) : (
        <Empty>Tidak ada akun yang cocok dengan saringan ini.</Empty>
      )}
    </>
  )
}
