import { Filters, SearchFilter, SelectFilter } from '@/components/panel/filters'
import type { RoleOption } from '../queries'

export const AccountSearch = ({ roles, found }: { roles: RoleOption[]; found: number }) => (
  <Filters found={`${found} akun`}>
    <SearchFilter name="cari" label="Cari nama atau email" />
    <SelectFilter name="peran" label="Peran">
      <option value="">Semua peran</option>
      {roles.map(({ id, name }) => (
        <option key={id} value={id}>
          {name}
        </option>
      ))}
    </SelectFilter>
    <SelectFilter name="status" label="Status">
      <option value="">Aktif</option>
      <option value="nonaktif">Nonaktif</option>
      <option value="semua">Semua status</option>
    </SelectFilter>
  </Filters>
)
