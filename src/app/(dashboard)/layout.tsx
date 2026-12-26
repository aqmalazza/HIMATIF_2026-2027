import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { Glow } from '@/components/background/glow'
import '@/components/panel/panel.css'
import css from './layout.module.css'

export const metadata: Metadata = { robots: { index: false, follow: false } }

// Dua cahaya landing page, di sudut kanan atas dan kiri bawah. Lebih redup, karena isinya padat.
const gradient = [
  'radial-gradient(48vmax 30vmax at 100% -8%, color-mix(in srgb, var(--color-cahaya-1) 55%, transparent), transparent 70%)',
  'radial-gradient(46vmax 30vmax at 0% 108%, color-mix(in srgb, var(--color-cahaya-2) 65%, transparent), transparent 70%)',
].join()

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <div className={css.dashboard}>
      <Glow gradient={gradient} />
      {children}
    </div>
  )
}
