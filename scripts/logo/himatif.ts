import type { Corner } from './fracture.ts'
import { part, ringOf, stroke, type Part, type Style } from './part.ts'
import { arc, contains, type Ring } from './polygon.ts'
import { flatten, pathsOf } from './svg.ts'

const NAVY = '#00007e'
const WHITE = '#ffffff'
const ENAMEL: Style = { z: 0, d: 120, b: 5, m: 0, c: NAVY, size: 52, body: true }
const RIM: Style = { z: 18, d: 156, b: 8, m: 1, c: WHITE, size: 50, body: true }
const LETTER: Style = { z: 13, d: 14, b: 1.2, m: 1, c: WHITE, size: 60 }
const CIRCUIT: Style = { z: 14, d: 15, b: 1.5, m: 1, c: WHITE, size: 34 }
const BULB: Style = { z: 38, d: 42, b: 5, m: 1, c: WHITE, size: 38, body: true }
const TRACE: Style = { z: 43, d: 6, b: 1, m: 0, c: NAVY, size: 34 }

/** Cincin logo, dibagi rata menjadi beberapa juring supaya tidak berlubang. */
function sectors(inner: number, outer: number, count: number, style: Style): Part[] {
  const steps = 96 / count
  return Array.from({ length: count }, (_, i) => {
    const [from, to] = [i, i + 1].map((n) => (n * 2 * Math.PI) / count) as [number, number]
    const ring = [
      ...arc(570, 570, outer, from, to, steps),
      ...arc(570, 570, inner, to, from, steps),
    ]
    // Sisi lurus di antara dua juring bukan tepi logo, jadi tidak diberi tepi miring.
    const corners = ring.map((at, side): Corner => {
      return { at, side, inner: side % (steps + 1) === steps }
    })
    return { style, rings: [ringOf(corners, style)] }
  })
}

export const size = { width: 1140, height: 1140 }

export function himatif(): Part[] {
  // 0 lingkaran, 1 salinan untuk mask, 2 cincin putih; sisanya isi logo sesuai urutan di berkas.
  const paths = pathsOf('public/images/logo-himatif.svg')
  const at = (start: string) => {
    const found = paths.find((path) => path.d.startsWith(start))
    if (!found) throw new Error(`Bagian logo tidak ditemukan: ${start}`)
    return found
  }
  const shapes = (...starts: string[]) => starts.flatMap((start) => flatten(at(start).d))

  // Tulisan melingkar. Cincin di dalam huruf lain adalah lubangnya.
  const glyphs = flatten(paths.at(-1)!.d).map(({ ring }) => ring)
  const inside = (outer: Ring, ring: Ring) => outer !== ring && contains(outer, ring[0]!)
  const letters = glyphs
    .filter((ring) => !glyphs.some((outer) => inside(outer, ring)))
    .map((ring) => part([ring, ...glyphs.filter((hole) => inside(ring, hole))], LETTER, 0.9))

  // Jalur sirkuit putih di kiri dan kanan bohlam.
  const circuits = shapes(
    'M330.074',
    'M340.366',
    'M820.218',
    'M371.777 723.78C',
    'M788.807',
    'M379.463 870.475C',
    'M781.121',
  ).flatMap((line) => stroke(line, 7, CIRCUIT))

  // Jalur dan titik sambungan biru di atas bohlam.
  const traces = shapes(
    'M484.989',
    'M471.223',
    'M484.589',
    'M570 451.374',
    'M533.911 725.584',
  ).flatMap((line) => stroke(line, 7, TRACE))
  const nodes = shapes(
    'M484.99 ',
    'M662.761',
    'M569.999',
    'M464.405',
    'M675.594',
    'M477.771',
    'M662.227',
  ).flatMap(({ ring }) => [
    part([ring], { ...TRACE, z: 44, b: 1 }),
    ...stroke({ ring, closed: true }, 7, { ...TRACE, z: 46, d: 8 }),
  ])

  // Cip di tengah bohlam, bertumpuk sesuai urutannya di berkas.
  const chip = ['M624.468', 'M616.782', 'M547.945', 'M602.881', 'M554.294', 'M579.089'].flatMap(
    (start, i): Part[] => {
      const path = at(start)
      const width = Number(path.get('stroke-width') ?? 0)
      const fill = path.get('fill')
      const z = 62 + i * 2.5
      return flatten(path.d).flatMap((line) => {
        const white = fill === 'white'
        const base: Style = {
          z,
          d: i ? 3 : 28,
          b: i ? 0.6 : 4,
          m: white ? 1 : 0,
          c: WHITE,
          size: 34,
        }
        const edge: Style = { ...TRACE, z: z + 1, d: 3, b: 0.4 }
        return [
          ...(fill ? [part([line.ring], { ...base, c: white ? WHITE : fill }, 0.3)] : []),
          ...(width ? stroke(line, width + 1, edge, 0.3) : []),
        ]
      })
    },
  )

  return [
    ...sectors(537, 570, 6, RIM),
    ...sectors(331, 537, 4, ENAMEL),
    part([arc(570, 570, 331, 0, 2 * Math.PI, 96).slice(1)], ENAMEL, 0.05),
    ...letters,
    ...circuits,
    part([shapes('M570 255.891')[0]!.ring], BULB),
    ...traces,
    ...nodes,
    ...chip,
  ]
}
