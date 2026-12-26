import type { ReactNode } from 'react'

type TreeHeadProps = {
  /** Singkatannya, tampil besar. */
  short: string
  title: string
  /** Isi kartu pemimpinnya. */
  children: ReactNode
}

/**
 * Puncak satu pohon: kartu pemimpin di tengah, dan namanya di samping. Letak namanya berselang-seling
 * kanan dan kiri mengikuti urutan pohonnya. Diatur di officers.css.
 */
export function TreeHead({ short, title, children }: TreeHeadProps) {
  return (
    <div className="pohon-kepala">
      <div data-samping className="pohon-judul">
        <p className="pohon-singkat">{short}</p>
        <h3>{title}</h3>
      </div>
      <div data-kartu className="tempat-kartu">
        {children}
      </div>
    </div>
  )
}
