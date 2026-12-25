import { part, stroke, type Part, type Style } from './part.ts'
import type { Point } from './polygon.ts'
import { flatten, pathsOf } from './svg.ts'

const [CYAN, LANGIT, ROYAL] = ['#00d8f0', '#2ba4ff', '#3f4cff'] as const
/** Titik awal gradasi ketiga lengan, disalin dari <linearGradient> di berkas logo. */
const START: Point = [675.366, 461.699]

const arm = (end: Point, color: string): Style => ({
  z: 62,
  d: 124,
  b: 13,
  m: 0,
  // Seperempat pertama gradasinya masih sewarna.
  c: {
    from: [START[0] + (end[0] - START[0]) / 4, START[1] + (end[1] - START[1]) / 4],
    to: end,
    colors: [CYAN, color],
  },
  size: 34,
  body: true,
})
const layer = (z: number, c: string): Style => ({ z, d: 34, b: 5, m: 2, c, size: 30, body: true })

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
    part([first.ring], arm([812.452, 38.9051], CYAN), 0.3),
    part([second.ring], arm([1029.19, 854.425], LANGIT), 0.3),
    part([third.ring], arm([64.3083, 591.912], ROYAL), 0.3),
    ...stroke(bottom, 16, layer(-10, ROYAL), 0.1),
    ...stroke(middle, 16, layer(34, LANGIT), 0.1),
    part([rhombus.ring.slice(0, 4)], layer(82, CYAN), 0.1),
  ]
}
