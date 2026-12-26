import { errorOf } from '@/components/panel/action-form'
import { Field, FieldPair, SelectField } from '@/components/panel/field'
import type { useAction } from '@/components/panel/use-action'
import type { RoleOption } from './queries'

type AccountFieldsProps = {
  state: ReturnType<typeof useAction>['state']
  account?: { name: string; email: string; roleId: string; endsOn: string | null }
  /** Kosong untuk akun Ketua, yang peran dan masa tugasnya tidak diatur di sini. */
  roles: RoleOption[] | null
  /** Tanggal hari ini di Indonesia barat. */
  today: string
}

/** Isian yang sama untuk akun baru dan akun yang diubah. */
export const AccountFields = ({ state, account, roles, today }: AccountFieldsProps) => (
  <>
    <FieldPair>
      <Field
        name="name"
        label="Nama lengkap"
        autoComplete="off"
        maxLength={120}
        defaultValue={account?.name}
        error={errorOf(state, 'name')}
      />
      <Field
        name="email"
        type="email"
        label="Email"
        autoComplete="off"
        autoCapitalize="none"
        spellCheck={false}
        defaultValue={account?.email}
        error={errorOf(state, 'email')}
      />
    </FieldPair>
    {roles && (
      <FieldPair>
        <SelectField
          name="roleId"
          label="Peran"
          defaultValue={roles.some(({ id }) => id === account?.roleId) ? account?.roleId : ''}
          error={errorOf(state, 'roleId')}
        >
          <option value="" disabled>
            Pilih peran
          </option>
          {roles.map(({ id, name }) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </SelectField>
        <Field
          name="endsOn"
          type="date"
          label="Bertugas sampai"
          min={today}
          hint="Boleh kosong. Setelah hari itu, akunnya tidak bisa masuk."
          defaultValue={account?.endsOn ?? ''}
          error={errorOf(state, 'endsOn')}
        />
      </FieldPair>
    )}
  </>
)
