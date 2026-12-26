import Link from 'next/link'
import { Panel } from '@/components/panel/panel'
import { Row, Rows } from '@/components/panel/rows'
import { formatMoment } from '@/components/panel/time'
import { actionLabel } from '@/server/audit/actions'
import { ChangeText } from '../audit-log/change-text'
import { describeChanges } from '../changes'
import type { AuditRow } from '../queries'

/** Yang terakhir terjadi pada satu data, dengan tautan ke semua catatannya (AUD-06). */
export function History({ id, entries, now }: { id: string; entries: AuditRow[]; now: Date }) {
  if (entries.length === 0) return null
  return (
    <Panel
      title="Riwayat"
      aside={
        <Link href={`/dashboard/jejak-audit?data=${id}`} prefetch={false} className="tautan">
          Lihat semua
        </Link>
      }
    >
      <Rows>
        {entries.map(({ id, at, action, actorName, before, after }) => (
          <Row
            key={id}
            title={actionLabel(action)}
            note={
              <>
                {describeChanges(before, after).map(({ label, ...change }) => (
                  <span key={label} className="block">
                    {label}: <ChangeText {...change} />
                  </span>
                ))}
                {actorName}, {formatMoment(at, now)}
              </>
            }
          />
        ))}
      </Rows>
    </Panel>
  )
}
