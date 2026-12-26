import type { CSSProperties } from 'react'

/** Banyaknya pola di cover.css. */
const PATTERNS = 5

/** Angka tetap dari sebuah teks. Teks yang sama selalu memberi angka yang sama. */
export function seedOf(text: string) {
  let seed = 7
  for (const letter of text) seed = (seed * 31 + letter.codePointAt(0)!) % 100_003
  return seed
}

/** Sampul abstrak pengganti foto. `order` membuat sampul yang berdampingan tidak pernah sama. */
export function Cover({ title, order }: { title: string; order: number }) {
  const seed = seedOf(title)
  const style = {
    '--x': `${15 + (seed % 70)}%`,
    '--y': `${10 + ((seed >> 3) % 70)}%`,
    '--putar': `${((seed >> 5) % 120) - 60}deg`,
  } as CSSProperties
  return <span aria-hidden="true" className="sampul" data-pola={order % PATTERNS} style={style} />
}
