import type { ReactNode } from 'react'
import css from './details.module.css'

/** Pasangan nama dan isinya, satu per baris. */
export const Details = ({ items }: { items: { label: string; value: ReactNode }[] }) => (
  <dl className={css.rincian}>
    {items.map(({ label, value }) => (
      <div key={label}>
        <dt>{label}</dt>
        <dd>{value}</dd>
      </div>
    ))}
  </dl>
)
