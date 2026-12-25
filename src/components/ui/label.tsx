import type { ReactNode } from 'react'

export function Label({ children }: { children: ReactNode }) {
  return (
    <span className="inline-block rounded-kartu border border-garis px-2.5 py-1 text-sm text-teks-lembut">
      {children}
    </span>
  )
}
