import type { ReactNode } from 'react'
import { RisingTitle } from '@/components/motion/rising-title'

type SectionProps = { id: string; title: string; children: ReactNode; className?: string }

export function Section({ id, title, children, className = '' }: SectionProps) {
  return (
    <section
      id={id}
      aria-labelledby={`judul-${id}`}
      className={`bidang py-20 md:py-36 ${className}`}
    >
      <div className="wadah">
        <RisingTitle id={`judul-${id}`} text={title} className="mb-12 md:mb-20" />
        {children}
      </div>
    </section>
  )
}
