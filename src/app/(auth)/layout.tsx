import type { ReactNode } from 'react'
import { Glow } from '@/components/background/glow'
import '@/components/panel/panel.css'

// Cahaya laut dalam di kiri bawah dan royal di atas, seperti hero landing page.
const gradient = [
  'radial-gradient(52vmax 38vmax at 0% 104%, var(--color-cahaya-2), transparent 70%)',
  'radial-gradient(48vmax 34vmax at 62% -6%, color-mix(in srgb, var(--color-cahaya-1) 62%, transparent), transparent 70%)',
].join()

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Glow gradient={gradient} />
      {children}
    </>
  )
}
