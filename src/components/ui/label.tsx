import type { ReactNode } from 'react'

type LabelProps = { children: ReactNode; className?: string }

export function Label({ children, className = 'bg-latar-lembut text-navy' }: LabelProps) {
  return (
    <span className={`inline-block rounded-full px-3 py-1 text-sm font-semibold ${className}`}>
      {children}
    </span>
  )
}
