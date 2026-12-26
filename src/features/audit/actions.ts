'use server'

import { formatNumber } from '@/components/panel/number'
import { formatSortable, isoDate } from '@/components/panel/time'
import { defineAction } from '@/server/action'
import { done } from '@/server/action/state'
import { actionLabel } from '@/server/audit/actions'
import { toCsv } from '@/server/csv'
import { describeChanges } from './changes'
import { getAuditLog, type AuditRow } from './queries'
import { auditFilters } from './schema'

const LIMIT = 10_000

const changesIn = ({ before, after }: AuditRow) =>
  describeChanges(before, after)
    .map(({ label, from, to }) => `${label}: ${from ? `${from} → ` : ''}${to}`)
    .join('; ')

export const exportAuditLog = defineAction({
  access: 'audit.view',
  input: auditFilters,
  async run(filters, { audit }) {
    const { entries, more } = await getAuditLog(filters, { limit: LIMIT })
    const text = toCsv(entries, {
      'Waktu (WIB)': ({ at }) => formatSortable(at),
      Orang: ({ actorName }) => actorName,
      Peran: ({ actorRole }) => actorRole,
      Kegiatan: ({ action }) => actionLabel(action),
      Data: ({ entityName }) => entityName,
      Rincian: changesIn,
      'Alamat IP': ({ ip }) => ip,
      Perangkat: ({ device }) => device,
    })
    await audit({
      action: 'audit.export',
      entity: 'audit',
      entityName: `${formatNumber(entries.length)} catatan`,
    })
    return done(
      { name: `jejak-audit-${isoDate(new Date())}.csv`, text },
      more
        ? `Hanya ${formatNumber(LIMIT)} catatan terbaru. Persempit tanggalnya untuk sisanya.`
        : undefined,
    )
  },
})
