import type { ReactNode } from 'react'
import { Icon } from '@/components/panel/icon'
import surface from '@/components/panel/surface.module.css'
import { formatClock, formatDayHeading, formatExact } from '@/components/panel/time'
import { actionLabel } from '@/server/audit/actions'
import { describeChanges } from '../changes'
import type { AuditRow } from '../queries'
import { ChangeText } from './change-text'
import css from './audit-log.module.css'

/** Catatan per hari. Setiap baris bisa dibuka untuk melihat perubahan dan asalnya (AUD-02). */
export const AuditLog = ({ entries, now }: { entries: AuditRow[]; now: Date }) => (
  <div className={css.jejak}>
    {[...Map.groupBy(entries, ({ at }) => formatDayHeading(at, now))].map(([day, entries]) => (
      <section key={day}>
        <h2>{day}</h2>
        <ul className={surface.bidang}>
          {entries.map((entry) => (
            <li key={entry.id}>
              <Entry entry={entry} />
            </li>
          ))}
        </ul>
      </section>
    ))}
  </div>
)

function Entry({ entry }: { entry: AuditRow }) {
  const { at, actorId, actorName, actorRole, action, entityId, entityName, ip, device } = entry
  // Nama akunnya sendiri tidak ditulis dua kali.
  const target = entityId && entityId === actorId ? null : entityName
  const facts: [string, ReactNode][] = [
    ...describeChanges(entry.before, entry.after).map((change): [string, ReactNode] => [
      change.label,
      <ChangeText key={change.label} {...change} />,
    ]),
    ['Waktu', formatExact(at)],
  ]
  const origin = [device, ip].filter(Boolean).join(' · ')
  if (origin) facts.push(['Perangkat', origin])

  return (
    <details className={css.catatan}>
      <summary>
        <time dateTime={at.toISOString()}>{formatClock(at)}</time>
        <span className={css.kegiatan} data-gagal={action.endsWith('-failed') || undefined}>
          {actionLabel(action)} {target && <b>{target}</b>}
        </span>
        <span className={css.pelaku}>
          {actorName} <small>{actorRole}</small>
        </span>
        <Icon name="open" />
      </summary>
      <dl>
        {facts.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </details>
  )
}
