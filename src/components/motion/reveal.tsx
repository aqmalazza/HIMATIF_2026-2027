import type { ReactNode } from 'react'
import type { Move } from './reveal-animation'

type RevealProps = {
  children: ReactNode
  move?: Move
  /** Bagian yang bergerak. Bawaannya semua anak langsung. */
  target?: string
  className?: string
}

/** Menandai isi yang muncul saat masuk layar. Gerakannya diatur di `reveal-animation.ts`. */
export function Reveal({ children, move = 'naik', target = ':scope > *', className }: RevealProps) {
  return (
    <div data-gerak={move} data-sasaran={target} className={className}>
      {children}
    </div>
  )
}
