import type { ReactNode } from 'react'

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <li
      className={`flex flex-col overflow-hidden rounded-kartu border border-garis bg-latar ${className}`}
    >
      {children}
    </li>
  )
}
