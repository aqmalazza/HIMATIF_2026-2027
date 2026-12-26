'use client'

import { useEffect } from 'react'
import { startFaintGrain } from './grain'

/** Latar halaman di luar landing page: cahaya yang sama, dengan tempat yang berbeda. */
export function Glow({ gradient }: { gradient: string }) {
  useEffect(startFaintGrain, [])
  return (
    <div
      aria-hidden="true"
      className="cahaya"
      style={{ '--gradasi': `${gradient}, var(--color-latar)` } as React.CSSProperties}
    />
  )
}
