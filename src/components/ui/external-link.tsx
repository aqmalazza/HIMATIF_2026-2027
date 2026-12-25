import type { ReactNode } from 'react'

type ExternalLinkProps = { href: string; children: ReactNode; className?: string }

// Tautan ke situs lain selalu membuka tab baru dengan aman (SEC-04).
export function ExternalLink({ href, children, className = 'underline' }: ExternalLinkProps) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
      <span className="sr-only"> (membuka tab baru)</span>
    </a>
  )
}
