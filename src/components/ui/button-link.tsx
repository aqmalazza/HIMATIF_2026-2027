import type { ReactNode } from 'react'

const styles = {
  utama: 'bg-teks text-latar hover:bg-teks/85',
  garis: 'border border-teks/40 hover:border-teks',
}

type ButtonLinkProps = { href: string; children: ReactNode; variant?: keyof typeof styles }

export function ButtonLink({ href, children, variant = 'utama' }: ButtonLinkProps) {
  return (
    <a
      href={href}
      className={`inline-flex min-h-12 items-center rounded-kartu px-4.5 py-2 font-semibold transition-colors sm:px-7 ${styles[variant]}`}
    >
      {children}
    </a>
  )
}
