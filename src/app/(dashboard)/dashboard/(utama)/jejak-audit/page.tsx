import type { Metadata } from 'next'
import { Empty } from '@/components/panel/empty'
import { ExportButton } from '@/components/panel/export-button'
import { PageTitle } from '@/components/panel/page-title'
import { Pager } from '@/components/panel/pager'
import { isoDate } from '@/components/panel/time'
import { exportAuditLog } from '@/features/audit/actions'
import { AuditLog } from '@/features/audit/audit-log/audit-log'
import { AuditSearch } from '@/features/audit/audit-log/audit-search'
import { countAuditLog, getAuditLog, getPeople } from '@/features/audit/queries'
import { auditPage } from '@/features/audit/schema'
import { requireSession } from '@/server/auth/session'

export const metadata: Metadata = { title: 'Jejak audit' }

export default async function AuditLogPage({ searchParams }: PageProps<'/dashboard/jejak-audit'>) {
  await requireSession('audit.view')
  const { sebelum, ...filters } = auditPage.parse(await searchParams)
  const [{ entries, more }, found, people] = await Promise.all([
    getAuditLog(filters, { before: sebelum }),
    countAuditLog(filters),
    getPeople(),
  ])
  const now = new Date()
  return (
    <>
      <PageTitle aside={<ExportButton action={exportAuditLog}>Ekspor CSV</ExportButton>}>
        Jejak audit
      </PageTitle>
      <AuditSearch
        people={people}
        found={found}
        subject={entries[0]?.entityName}
        today={isoDate(now)}
      />
      {entries.length > 0 ? (
        <AuditLog entries={entries} now={now} />
      ) : (
        <Empty>Tidak ada catatan yang cocok dengan saringan ini.</Empty>
      )}
      <Pager older={more ? entries.at(-1)!.id : undefined} />
    </>
  )
}
