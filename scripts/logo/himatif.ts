import type { Corner } from './fracture.ts'
import { part, ringOf, stroke, type Part, type Style } from './part.ts'
import { arc, contains, type Point, type Ring } from './polygon.ts'
import { flatten, pathsOf } from './svg.ts'

const NAVY = '#00007e'
const WHITE = '#ffffff'
/** Piringan biru di dalam cincin. Tidak punya garis sendiri, karena tepinya adalah cincin itu. */
const ENAMEL: Style = { z: 0, d: 128, b: 6, m: 0, c: NAVY }
const RIM: Style = { z: 30, d: 182, b: 13, m: 1, c: WHITE, f: 2 }
const LETTER: Style = { z: 20, d: 21, b: 2.4, m: 1, c: WHITE, f: 1 }
const CIRCUIT: Style = { z: 20, d: 21, b: 2.4, m: 1, c: WHITE, f: 1 }
const BULB: Style = { z: 56, d: 60, b: 16, m: 1, c: WHITE, f: 2 }
const TRACE: Style = { z: 64, d: 10, b: 1.6, m: 0, c: NAVY, f: 1 }
/** Titik potong piringan di belakang bohlam: satu di tengah, enam di sekelilingnya. */
const PLATES: Ring = [
  [570, 560],
  ...[0.3, 1.35, 2.3, 3.4, 4.45, 5.4].map((angle): Point => {
    return [570 + 235 * Math.cos(angle), 570 + 235 * Math.sin(angle)]
  }),
]

/**
 * Cincin logo, dibagi rata menjadi beberapa juring supaya tidak berlubang. `flush` = tepi dalamnya
 * menyambung rata dengan bidang di dalamnya.
 */
function sectors(inner: number, outer: number, count: number, style: Style, flush = false): Part[] {
  const steps = 96 / count
  return Array.from({ length: count }, (_, i) => {
    const [from, to] = [i, i + 1].map((n) => (n * 2 * Math.PI) / count) as [number, number]
    const ring = [
      ...arc(570, 570, outer, from, to, steps),
      ...arc(570, 570, inner, to, from, steps),
    ]
    // Sisi lurus di antara dua juring bukan tepi logo, jadi tidak diberi tepi miring.
    const corners = ring.map((at, side): Corner => {
      return { at, side, inner: side % (steps + 1) === steps || (flush && side > steps) }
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
    part([ring], { ...TRACE, z: 65, b: 1 }),
    ...stroke({ ring, closed: true }, 7, { ...TRACE, z: 69, d: 14 }),
  ])

  // Cip di tengah bohlam, bertumpuk sesuai urutannya di berkas.
  const chip = ['M624.468', 'M616.782', 'M547.945', 'M602.881', 'M554.294', 'M579.089'].flatMap(
    (start, i): Part[] => {
      const path = at(start)
      const width = Number(path.get('stroke-width') ?? 0)
      const fill = path.get('fill')
      const z = 88 + i * 4
      return flatten(path.d).flatMap((line) => {
        const white = fill === 'white'
        const base: Style = {
          z,
          d: i ? 5 : 34,
          b: i ? 0.8 : 5,
          m: white ? 1 : 0,
          c: WHITE,
          f: 1,
        }
        const edge: Style = { ...TRACE, z: z + 1.5, d: 5, b: 0.5 }
        return [
          ...(fill ? [part([line.ring], { ...base, c: white ? WHITE : fill }, 0.3)] : []),
          ...(width ? stroke(line, width + 1, edge, { tolerance: 0.3 }) : []),
        ]
      })
    },
  )

  const disc = arc(570, 570, 331, 0, 2 * Math.PI, 96)
    .slice(1)
    .map((at, side): Corner => ({ at, side, inner: true }))

  return [
    ...sectors(537, 570, 8, RIM),
    ...sectors(331, 537, 8, ENAMEL, true),
    { style: ENAMEL, rings: [ringOf(disc, ENAMEL)], seeds: PLATES },
    ...letters,
    ...circuits,
    part([shapes('M570 255.891')[0]!.ring], BULB),
    ...traces,
    ...nodes,
    ...chip,
  ]
}
