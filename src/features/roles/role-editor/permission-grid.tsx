'use client'

import { Button } from '@/components/panel/button'
import { Checkbox } from '@/components/panel/checkbox'
import { allPermissions, featureList, featureOf, type Permission } from '@/server/auth/permissions'
import css from './permission-grid.module.css'

type PermissionGridProps = {
  ticked: ReadonlySet<string>
  onChange: (ticked: ReadonlySet<string>) => void
}

/** Tiga hak yang dimiliki hampir semua fitur. Hak lainnya ditulis di kolom terakhir. */
const columns = ['Lihat', 'Tulis', 'Hapus']

/** Hak sebuah peran: satu baris per fitur (PRN-04). */
export function PermissionGrid({ ticked, onChange }: PermissionGridProps) {
  const full = ticked.size === allPermissions.length

  function toggle(name: Permission, on: boolean) {
    const feature = featureOf(name)
    const view = `${feature}.view`
    if (on) return onChange(new Set([...ticked, name, view]))
    // Tanpa hak melihat, hak lain atas fitur itu tidak ada gunanya.
    const kept = (other: string) => (name === view ? featureOf(other) !== feature : other !== name)
    onChange(new Set([...ticked].filter(kept)))
  }

  return (
    <fieldset className={css.hak}>
      <legend>Hak akses</legend>
      <Button
        look="teks"
        className={css.semua}
        onClick={() => onChange(new Set(full ? [] : allPermissions))}
      >
        {full ? 'Kosongkan' : 'Centang semua'}
      </Button>
      <div className={css.kisi}>
        <div aria-hidden="true">
          <span />
          {columns.map((label) => (
            <span key={label}>{label}</span>
          ))}
          <span>Hak khusus</span>
        </div>
        {featureList.map(({ name, label, permissions }) => {
          const box = (permission: (typeof permissions)[number]) => (
            <Checkbox
              key={permission.name}
              name={permission.name}
              checked={ticked.has(permission.name)}
              onChange={({ target }) => toggle(permission.name, target.checked)}
            >
              {permission.label}
            </Checkbox>
          )
          return (
            <div key={name} role="group" aria-label={label}>
              <b>{label}</b>
              {columns.map((column) => {
                const permission = permissions.find(({ label }) => label === column)
                return permission ? box(permission) : <i key={column} />
              })}
              <div>{permissions.filter(({ label }) => !columns.includes(label)).map(box)}</div>
            </div>
          )
        })}
      </div>
    </fieldset>
  )
}
