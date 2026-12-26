import { Panel } from '@/components/panel/panel'
import type { getRole } from '../queries'
import css from './role-editor.module.css'

type Accounts = NonNullable<Awaited<ReturnType<typeof getRole>>>['accounts']

/** Akun yang memakai sebuah peran. Selama masih ada, perannya tidak bisa dihapus (PRN-03). */
export const RoleAccounts = ({ accounts }: { accounts: Accounts }) => (
  <Panel title="Dipakai oleh">
    <ul className={css.pemakai}>
      {accounts.map(({ id, name, active }) => (
        <li key={id} data-diam={!active || undefined}>
          {name}
          {!active && ' (nonaktif)'}
        </li>
      ))}
      {accounts.length === 0 && <li data-diam>Belum ada</li>}
    </ul>
  </Panel>
)
