import type { CSSProperties, ReactNode } from 'react'

type BranchProps = {
  /** Anak-anak pohon, sudah berupa <li>. */
  children: ReactNode
  count: number
  className?: string
}

/**
 * Cabang pohon: satu batang dari atasannya, satu palang, dan satu ranting ke tiap anak. Garisnya
 * tumbuh saat digulir, lalu denyut cahaya mengalir dari anak ke atasannya. Diatur di tree.css.
 */
export function Branch({ children, count, className = '' }: BranchProps) {
  return (
    <div className={`cabang ${className}`} style={{ '--anak': count } as CSSProperties}>
      <span aria-hidden="true" data-jalur className="jalur batang" />
      <span aria-hidden="true" data-jalur className="jalur palang" />
      <ul className="cabang-anak">{children}</ul>
    </div>
  )
}

/** Satu anak cabang, dengan ranting ke palangnya. */
export function Leaf({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <li className={`ranting ${className}`}>
      <span aria-hidden="true" data-jalur className="jalur" />
      {children}
    </li>
  )
}
