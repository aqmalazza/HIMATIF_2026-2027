import { Icon, type IconName } from '@/components/panel/icon'
import { Panel } from '@/components/panel/panel'
import { can, featureList, type Access } from '@/server/auth/permissions'
import css from './role-editor.module.css'

export type MenuPage = { label: string; icon: IconName; access: Access }

type MenuPreviewProps = { ticked: ReadonlySet<string>; pages: MenuPage[] }

/** Menu yang akan dilihat pemegang peran ini (PRN-04). */
export function MenuPreview({ ticked, pages }: MenuPreviewProps) {
  const holder = { role: { isAdmin: false }, permissions: ticked }
  // Hak untuk fitur yang belum jadi boleh diberikan sekarang, dan langsung berlaku setelah jadi.
  const planned = featureList.filter(
    ({ name }) =>
      ticked.has(`${name}.view`) && !pages.some(({ access }) => access === `${name}.view`),
  )
  return (
    <Panel title="Menu yang terlihat">
      <ul className={css.menu}>
        {pages
          .filter(({ access }) => can(holder, access))
          .map(({ label, icon }) => (
            <li key={label}>
              <Icon name={icon} />
              {label}
            </li>
          ))}
        {planned.map(({ name, label }) => (
          <li key={name} data-nanti>
            {label} <small>menyusul</small>
          </li>
        ))}
      </ul>
    </Panel>
  )
}
