import type { ReactNode } from 'react'

type CardProps = { children: ReactNode; className?: string }

/** Satu butir dalam daftar. Tanpa kotak: pemisahnya jarak, gambar, atau satu garis tipis. */
export function Card({ children, className = 'border-t border-garis pt-6' }: CardProps) {
  return <li className={`flex flex-col ${className}`}>{children}</li>
}
