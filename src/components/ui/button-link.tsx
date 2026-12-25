import type { ReactNode } from 'react'

type ButtonLinkProps = { href: string; children: ReactNode; secondary?: boolean }

export function ButtonLink({ href, children, secondary = false }: ButtonLinkProps) {
  const color = secondary ? 'text-teks' : 'bg-aksen text-aksen-teks'
  return (
    <a href={href} className={`inline-block border border-aksen px-5 py-3 font-medium ${color}`}>
      {children}
    </a>
  )
}
