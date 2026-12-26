import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { Glow } from '@/components/background/glow'
import '@/components/panel/panel.css'

export const metadata: Metadata = { robots: { index: false, follow: false } }

// Dua cahaya landing page, di sudut kanan atas dan kiri bawah.
const gradient = [
  'radial-gradient(56vmax 38vmax at 100% -6%, color-mix(in srgb, var(--color-cahaya-1) 80%, transparent), transparent 70%)',
  'radial-gradient(54vmax 36vmax at 0% 104%, color-mix(in srgb, var(--color-cahaya-2) 90%, transparent), transparent 70%)',
].join()

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Glow gradient={gradient} />
      {children}
    </>
  )
}
