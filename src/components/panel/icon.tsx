import type { ReactNode } from 'react'
import css from './icon.module.css'

// Digambar sendiri di kotak 20 x 20 dengan tebal garis yang sama, jadi tidak ada pustaka ikon.
const shapes = {
  overview: (
    <>
      <rect x="3" y="3" width="5.75" height="7.25" rx="1.25" />
      <rect x="11.25" y="3" width="5.75" height="3.75" rx="1.25" />
      <rect x="11.25" y="9.75" width="5.75" height="7.25" rx="1.25" />
      <rect x="3" y="13.25" width="5.75" height="3.75" rx="1.25" />
    </>
  ),
  roles: (
    <>
      <path d="M10 2.75 4 5v4.6c0 3.6 2.4 6.3 6 7.65 3.6-1.35 6-4.05 6-7.65V5z" />
      <path d="m7.4 9.9 1.9 1.9 3.3-3.6" />
    </>
  ),
  menu: <path d="M3.5 6.75h13M3.5 13.25h13" />,
  close: <path d="m5 5 10 10M15 5 5 15" />,
  back: <path d="M11.75 4.75 6.5 10l5.25 5.25" />,
} satisfies Record<string, ReactNode>

export type IconName = keyof typeof shapes

/** Hiasan saja. Artinya selalu ditulis juga sebagai teks, atau sebagai aria-label tombolnya. */
export const Icon = ({ name }: { name: IconName }) => (
  <svg viewBox="0 0 20 20" aria-hidden="true" className={css.ikon}>
    {shapes[name]}
  </svg>
)
