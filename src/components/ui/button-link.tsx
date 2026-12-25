import type { ReactNode } from 'react'

const styles = {
  utama: 'bg-navy text-white hover:bg-royal',
  terang: 'bg-cyan text-navy hover:bg-white',
  garis: 'border-2 border-white/70 text-white hover:border-white hover:bg-white/10',
}

type ButtonLinkProps = { href: string; children: ReactNode; variant?: keyof typeof styles }

export function ButtonLink({ href, children, variant = 'utama' }: ButtonLinkProps) {
  return (
    <a
      href={href}
      className={`inline-flex min-h-12 items-center rounded-full px-4.5 py-2 sm:px-6 font-bold transition-colors ${styles[variant]}`}
    >
      {children}
    </a>
  )
}
