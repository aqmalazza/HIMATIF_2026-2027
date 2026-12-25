import type { ReactNode } from 'react'

export function Label({ children }: { children: ReactNode }) {
  return (
    <span className="inline-block border border-garis px-2 py-1 text-sm text-teks-lembut">
      {children}
    </span>
  )
}
