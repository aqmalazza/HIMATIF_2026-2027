import { DateFilter, Filters, FixedFilter, SelectFilter } from '@/components/panel/filters'
import { formatNumber } from '@/components/panel/number'
import { auditCatalog } from '@/server/audit/actions'
import type { getPeople } from '../queries'
import { NO_ACCOUNT } from '../schema'

type AuditSearchProps = {
  people: Awaited<ReturnType<typeof getPeople>>
  found: number
  /** Nama data yang riwayatnya sedang dibuka. */
  subject?: string
  today: string
}

export const AuditSearch = ({ people, found, subject, today }: AuditSearchProps) => (
  <Filters found={`${formatNumber(found)} catatan`}>
    <SelectFilter name="orang" label="Orang">
      <option value="">Semua orang</option>
      {people.map(({ id, name }) => (
        <option key={id} value={id}>
          {name}
        </option>
      ))}
      <option value={NO_ACCOUNT}>Tanpa akun</option>
    </SelectFilter>
    <SelectFilter name="kegiatan" label="Kegiatan">
      <option value="">Semua kegiatan</option>
      {Object.entries(auditCatalog).map(([group, { label, actions }]) => (
        <optgroup key={group} label={label}>
          <option value={group}>Semua tentang {label.toLowerCase()}</option>
          {Object.entries(actions).map(([name, label]) => (
            <option key={name} value={`${group}.${name}`}>
              {label}
            </option>
          ))}
        </optgroup>
      ))}
    </SelectFilter>
    <DateFilter name="dari" label="Dari" max={today} />
    <DateFilter name="sampai" label="Sampai" max={today} />
    <FixedFilter name="data">Hanya {subject ?? 'data ini'}</FixedFilter>
  </Filters>
)
