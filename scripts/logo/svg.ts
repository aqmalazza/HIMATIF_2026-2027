import { readFileSync } from 'node:fs'
import type { Ring } from './polygon.ts'

export type Path = { d: string; get: (name: string) => string | undefined }
export const pathsOf = (file: string): Path[] =>
  [...readFileSync(file, 'utf8').matchAll(/<path\b([^>]*)>/g)].map(([, attributes]) => {
    const get = (name: string) => attributes!.match(new RegExp(`(?:^|\\s)${name}="([^"]*)"`))?.[1]
    return { d: get('d')!, get }
  })

/** Mengubah `d` (perintah M L H V C Z absolut) menjadi titik-titik. */
export function flatten(d: string): { ring: Ring; closed: boolean }[] {
  const out: { ring: Ring; closed: boolean }[] = []
  let ring: Ring = []
  let [x, y] = [0, 0]
  for (const [, command, body] of d.matchAll(/([A-Za-z])([^A-Za-z]*)/g)) {
    const n = (body!.match(/-?\d*\.?\d+(?:e-?\d+)?/g) ?? []).map(Number)
    if (command === 'M') {
      ring = []
      out.push({ ring, closed: false })
    }
    if (command === 'M' || command === 'L')
      for (let i = 0; i < n.length; i += 2) ring.push([(x = n[i]!), (y = n[i + 1]!)])
    else if (command === 'H') for (const v of n) ring.push([(x = v), y])
    else if (command === 'V') for (const v of n) ring.push([x, (y = v)])
    else if (command === 'C')
      for (let i = 0; i < n.length; i += 6) {
        const [a, b, c, e, f, g] = n.slice(i, i + 6) as [
          number,
          number,
          number,
          number,
          number,
          number,
        ]
        for (let k = 1; k <= 8; k++) {
          const t = k / 8
          const u = 1 - t
          const at = (p0: number, p1: number, p2: number, p3: number) =>
            u ** 3 * p0 + 3 * u * u * t * p1 + 3 * u * t * t * p2 + t ** 3 * p3
          ring.push([at(x, a, c, f), at(y, b, e, g)])
        }
        ;[x, y] = [f, g]
      }
    else if (command === 'Z') out.at(-1)!.closed = true
    else throw new Error(`Perintah SVG "${command}" belum didukung`)
  }
  return out
}
