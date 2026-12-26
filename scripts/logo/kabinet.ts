import { part, stroke, type Part, type Style } from './part.ts'
import { spine, type Point, type Ring } from './polygon.ts'
import { flatten, pathsOf } from './svg.ts'

const [CYAN, LANGIT, ROYAL] = ['#00d8f0', '#2ba4ff', '#3f4cff'] as const
/** Titik awal gradasi ketiga lengan, disalin dari <linearGradient> di berkas logo. */
const START: Point = [675.366, 461.699]

const paint = (end: Point, color: string): Style => ({
  z: 70,
  d: 140,
  b: 16,
  m: 0,
  // Seperempat pertama gradasinya masih sewarna.
  c: {
    from: [START[0] + (end[0] - START[0]) / 4, START[1] + (end[1] - START[1]) / 4],
    to: end,
    colors: [CYAN, color],
  },
  body: true,
})
const layer = (z: number, c: string): Style => ({ z, d: 40, b: 6, m: 2, c, body: true })

/** Satu bilah, dibelah menjadi `count` ruas dari pangkal ke ujungnya. */
const arm = (ring: Ring, count: number, style: Style): Part => ({
  ...part([ring], style, 0.3),
  seeds: spine(ring, count),
})
/** Satu lapisan inti: garis bersudut, dibelah tepat di sudutnya. */
const chevron = (line: Parameters<typeof stroke>[0], style: Style) =>
  stroke(line, 16, style, { tolerance: 0.1, size: 100 })

export const size = { width: 1080, height: 922 }

export function kabinet(): Part[] {
  const paths = pathsOf('public/images/logo-kabinet.svg').map(({ d }) => flatten(d)[0]!)
  const [first, second, third, rhombus, middle, bottom] = paths as [
    (typeof paths)[0],
    (typeof paths)[0],
    (typeof paths)[0],
    (typeof paths)[0],
    (typeof paths)[0],
    (typeof paths)[0],
  ]
  return [
    arm(first.ring, 5, paint([812.452, 38.9051], CYAN)),
    arm(second.ring, 6, paint([1029.19, 854.425], LANGIT)),
    arm(third.ring, 7, paint([64.3083, 591.912], ROYAL)),
    ...chevron(bottom, layer(-14, ROYAL)),
    ...chevron(middle, layer(42, LANGIT)),
    part([rhombus.ring.slice(0, 4)], layer(98, CYAN), 0.1),
  ]
}
