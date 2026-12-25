import type { ReactNode } from 'react'

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <li className={`flex flex-col border border-garis ${className}`}>{children}</li>
}
