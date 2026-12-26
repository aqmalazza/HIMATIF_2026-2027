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
  accounts: (
    <>
      <circle cx="7.75" cy="7" r="2.85" />
      <path d="M2.6 16.25c.45-2.75 2.5-4.25 5.15-4.25s4.7 1.5 5.15 4.25" />
      <path d="M12.6 4.4a2.85 2.85 0 0 1 0 5.2M15 12.5c1.35.65 2.15 1.95 2.4 3.75" />
    </>
  ),
  roles: (
    <>
      <path d="M10 2.75 4 5v4.6c0 3.6 2.4 6.3 6 7.65 3.6-1.35 6-4.05 6-7.65V5z" />
      <path d="m7.4 9.9 1.9 1.9 3.3-3.6" />
    </>
  ),
  audit: (
    <>
      <path d="M3.55 6.7a7 7 0 1 1-.4 4.8" />
      <path d="M3.1 3.4v3.5h3.5M10 6.4v4l2.7 1.5" />
    </>
  ),
  settings: (
    <>
      <path d="M3 6.25h7.5M15.5 6.25H17M3 13.75h1.5M9.5 13.75H17" />
      <circle cx="13" cy="6.25" r="2.25" />
      <circle cx="7" cy="13.75" r="2.25" />
    </>
  ),
  search: (
    <>
      <circle cx="9" cy="9" r="5.25" />
      <path d="m13 13 4 4" />
    </>
  ),
  menu: <path d="M3.5 6.75h13M3.5 13.25h13" />,
  close: <path d="m5 5 10 10M15 5 5 15" />,
  back: <path d="M11.75 4.75 6.5 10l5.25 5.25" />,
  open: <path d="M4.75 7.75 10 13l5.25-5.25" />,
} satisfies Record<string, ReactNode>

export type IconName = keyof typeof shapes

/** Hiasan saja. Artinya selalu ditulis juga sebagai teks, atau sebagai aria-label tombolnya. */
export const Icon = ({ name }: { name: IconName }) => (
  <svg viewBox="0 0 20 20" aria-hidden="true" className={css.ikon}>
    {shapes[name]}
  </svg>
)
