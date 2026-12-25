/*
 * Memecah kedua logo SVG menjadi kepingan untuk animasi bongkar pasang di hero.
 * Jalankan ulang hanya jika logonya berganti: node scripts/pecah-logo.mts
 */
import { readFileSync, writeFileSync } from 'node:fs'

type Point = [number, number]
type Ring = Point[]
type Shape = {
  /** Garis luar dan lubangnya, tiap cincin berupa [x, y, x, y, ...]. */
  p: number[][]
  /** Isi dan garis: nomor warna di `colors`. */
  f?: number
  s?: number
  w?: number
  /** Tembus pandang. */
  a?: number
  /** Garis terbuka, bukan bidang. */
  o?: 1
  /** Gradasi: x0, y0, warna0, x1, y1, warna1. */
  g?: number[]
}
/** `z` = lapisan (makin besar makin depan), `d` = tebal. */
type Piece = { z: number; d: number; s: Shape[] }

const colors: string[] = []
const color = (hex: string) => {
  const key = hex.toLowerCase()
  if (!colors.includes(key)) colors.push(key)
  return colors.indexOf(key)
}
const NAVY = color('#00007e')
const WHITE = color('#ffffff')

/** Mengubah `d` (perintah M L H V C Z absolut) menjadi titik-titik. */
function flatten(d: string): { ring: Ring; closed: boolean }[] {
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

/** Membuang titik yang hampir segaris (Douglas-Peucker). */
function simplify(points: Ring, tolerance: number): Ring {
  if (points.length < 3) return points
  const [first, last] = [points[0]!, points.at(-1)!]
  const [dx, dy] = [last[0] - first[0], last[1] - first[1]]
  const length = Math.hypot(dx, dy)
  let [index, max] = [0, 0]
  points.forEach(([px, py], i) => {
    const distance = length
      ? Math.abs(dy * (px - first[0]) - dx * (py - first[1])) / length
      : Math.hypot(px - first[0], py - first[1])
    if (distance > max) [index, max] = [i, distance]
  })
  if (max <= tolerance) return [first, last]
  return [
    ...simplify(points.slice(0, index + 1), tolerance).slice(0, -1),
    ...simplify(points.slice(index), tolerance),
  ]
}

const contains = (r: Ring, [x, y]: Point) =>
  r.reduce((inside, [ax, ay], i) => {
    const [bx, by] = r[(i + 1) % r.length]!
    return ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax ? !inside : inside
  }, false)

/** Memotong bidang dengan garis: menyisakan sisi tempat a*x + b*y >= c. */
function cut(r: Ring, a: number, b: number, c: number): Ring {
  const side = ([x, y]: Point) => a * x + b * y - c
  return r.flatMap((p, i) => {
    const q = r[(i + 1) % r.length]!
    const [sp, sq] = [side(p), side(q)]
    const out: Ring = sp >= 0 ? [p] : []
    if (sp >= 0 !== sq >= 0) {
      const t = sp / (sp - sq)
      out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t])
    }
    return out
  })
}

const pack = (r: Ring, tolerance = 0.7) =>
  simplify(r, tolerance).flatMap(([x, y]) => [Math.round(x * 2) / 2, Math.round(y * 2) / 2])

const arc = (cx: number, cy: number, radius: number, from: number, to: number, steps: number) =>
  Array.from({ length: steps + 1 }, (_, i): Point => {
    const angle = from + ((to - from) * i) / steps
    return [cx + radius * Math.cos(angle), cy + radius * Math.sin(angle)]
  })

function sectors(inner: number, outer: number, count: number, turn: number, f: number, z: number) {
  return Array.from({ length: count }, (_, i): Piece => {
    const from = turn + (i * 2 * Math.PI) / count
    const to = from + (2 * Math.PI) / count
    const steps = Math.ceil(64 / count)
    const back = inner ? arc(570, 570, inner, to, from, steps) : [[570, 570] as Point]
    return {
      z,
      d: 34,
      s: [{ p: [pack([...arc(570, 570, outer, from, to, steps), ...back], 0.3)], f }],
    }
  })
}

type Path = { d: string; get: (name: string) => string | undefined }
const pathsOf = (file: string): Path[] =>
  [...readFileSync(file, 'utf8').matchAll(/<path\b([^>]*)>/g)].map(([, attributes]) => {
    const get = (name: string) => attributes!.match(new RegExp(`(?:^|\\s)${name}="([^"]*)"`))?.[1]
    return { d: get('d')!, get }
  })

function himatif(): Piece[] {
  // 0 lingkaran, 1 salinan untuk mask, 2 cincin putih; sisanya isi logo sesuai urutan di berkas.
  const paths = pathsOf('public/images/logo-himatif.svg')
  const at = (start: string) => {
    const found = paths.filter((path) => path.d.startsWith(start))
    if (!found.length) throw new Error(`Bagian logo tidak ditemukan: ${start}`)
    return found[0]!
  }
  const lines = (start: string, s: number, z: number, clip = Infinity): Piece[] =>
    flatten(at(start).d).map(({ ring }) => ({
      z,
      d: 0,
      s: [{ p: [pack(ring.map(([x, y]): Point => [x, Math.min(y, clip)]))], s, w: 6, o: 1 }],
    }))
  const node = (start: string, s: number, z: number, f?: number): Piece => ({
    z,
    d: 0,
    s: [{ p: [pack(flatten(at(start).d)[0]!.ring)], s, w: 6, f }],
  })

  const bulb = flatten(at('M570 255.891').d)[0]!.ring
  const cuts = [250, 400, 520, 640, 800]
  const bulbSlices = cuts.slice(1).map((bottom, i): Piece => {
    const slice = cut(cut(bulb, 0, 1, cuts[i]!), 0, -1, -bottom)
    return { z: 24, d: 22, s: [{ p: [pack(slice)], f: WHITE }] }
  })

  // Tulisan melingkar: cincin yang berada di dalam huruf lain adalah lubangnya.
  const glyphs = flatten(paths.at(-1)!.d).map(({ ring }) => ring)
  const outer = glyphs.filter((r) => !glyphs.some((o) => o !== r && contains(o, r[0]!)))
  const letters = outer.map((ring): Piece => {
    const holes = glyphs.filter((r) => r !== ring && contains(ring, r[0]!))
    return { z: 22, d: 16, s: [{ p: [ring, ...holes].map((r) => pack(r, 1.5)), f: WHITE }] }
  })

  const chip = ['M624.468', 'M616.782', 'M547.945', 'M602.881', 'M554.294', 'M579.089']
  const chipShapes = chip.flatMap((start): Shape[] => {
    const path = at(start)
    const width = Number(path.get('stroke-width') ?? 0)
    const fill = path.get('fill')
    return flatten(path.d).map(({ ring, closed }) => ({
      p: [pack(ring, 0.4)],
      ...(fill && { f: color(fill === 'white' ? '#ffffff' : fill) }),
      ...(width && { s: NAVY, w: width }),
      ...(!closed && { o: 1 as const }),
    }))
  })

  return [
    ...sectors(538, 570, 9, 0.2, WHITE, 0),
    ...sectors(330, 541, 11, 0.05, NAVY, 0),
    ...sectors(0, 332, 7, 0.4, NAVY, 0),
    ...letters,
    ...bulbSlices,
    ...lines('M330.074 671.785', WHITE, 22),
    ...[
      'M340.366',
      'M820.218',
      'M371.777 723.78C',
      'M788.807',
      'M379.463 870.475C',
      'M781.121',
    ].map((start) => node(start, WHITE, 24)),
    ...['M484.989', 'M471.223', 'M484.589', 'M570 451.374'].flatMap((s) => lines(s, NAVY, 40)),
    ...lines('M533.911 725.584', NAVY, 40, 788),
    ...['M484.99 ', 'M662.761', 'M569.999', 'M464.405', 'M675.594', 'M477.771', 'M662.227'].map(
      (s) => node(s, NAVY, 42, WHITE),
    ),
    { z: 50, d: 26, s: chipShapes },
  ]
}

function kabinet(): Piece[] {
  const [arm0, arm1, arm2, rhombus, middle, bottom] = pathsOf('public/images/logo-kabinet.svg') as [
    Path,
    Path,
    Path,
    Path,
    Path,
    Path,
  ]
  const [cyan, langit, royal] = ['#00d8f0', '#2ba4ff', '#3f4cff'] as const
  // Titik awal dan akhir gradasi, disalin dari <linearGradient> di berkas logo.
  const arms = [
    { path: arm0, end: [812.452, 38.9051], to: cyan },
    { path: arm1, end: [1029.19, 854.425], to: langit },
    { path: arm2, end: [64.3083, 591.912], to: royal },
  ]
  const [sx, sy] = [675.366, 461.699]
  const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
  const mix = (to: string, t: number) => {
    const k = Math.min(1, Math.max(0, (t - 0.25) / 0.75))
    const [a, b] = [rgb(cyan), rgb(to)]
    return color(
      `#${a
        .map((v, i) =>
          Math.round(v + (b[i]! - v) * k)
            .toString(16)
            .padStart(2, '0'),
        )
        .join('')}`,
    )
  }

  const armPieces = arms.flatMap(({ path, end, to }) => {
    const ring = flatten(path.d)[0]!.ring
    // Pusat lengkung lengan (lingkaran yang paling pas), supaya potongannya tegak lurus lengan.
    let [a, b, c, d, e, g, h, k] = [0, 0, 0, 0, 0, 0, 0, 0]
    const [mx, my] = [0, 1].map(
      (i) => ring.reduce((sum, p) => sum + p[i]!, 0) / ring.length,
    ) as Point
    for (const [px, py] of ring) {
      const [x, y] = [px - mx, py - my]
      const q = x * x + y * y
      ;[a, b, c, d, e] = [a + x * x, b + x * y, c + y * y, d + x * q, e + y * q]
    }
    ;[g, h] = [d / 2, e / 2]
    k = a * c - b * b
    const [cx, cy] = [mx + (g * c - h * b) / k, my + (a * h - b * g) / k]
    const mid = Math.atan2(my - cy, mx - cx)
    const angle = ([x, y]: Point) => {
      const v = Math.atan2(y - cy, x - cx) - mid
      return Math.atan2(Math.sin(v), Math.cos(v))
    }
    const all = ring.map(angle)
    const [low, high] = [Math.min(...all), Math.max(...all)]
    const count = 7
    return Array.from({ length: count }, (_, i): Piece => {
      const [from, till] = [i, i + 1].map((n) => mid + low + ((high - low) * n) / count) as Point
      const part = cut(
        cut(ring, -Math.sin(from), Math.cos(from), -Math.sin(from) * cx + Math.cos(from) * cy),
        Math.sin(till),
        -Math.cos(till),
        Math.sin(till) * cx - Math.cos(till) * cy,
      )
      const [vx, vy] = [end[0]! - sx, end[1]! - sy]
      const along = part.map(([x, y]) => ((x - sx) * vx + (y - sy) * vy) / (vx * vx + vy * vy))
      const [t0, t1] = [Math.min(...along), Math.max(...along)]
      const g = [t0, t1].flatMap((t) => [
        Math.round(sx + vx * t),
        Math.round(sy + vy * t),
        mix(to, t),
      ])
      return { z: 0, d: 70, s: [{ p: [pack(part)], f: g[2], g }] }
    }).filter((piece) => piece.s[0]!.p[0]!.length > 5)
  })

  const top = flatten(rhombus.d)[0]!.ring.slice(0, 4)
  const centre: Point = [675.366, 405.9]
  const facets = top.map((p, i): Piece => ({
    z: 60,
    d: 0,
    s: [{ p: [pack([p, top[(i + 1) % 4]!, centre], 0)], f: color(cyan), a: 0.35 }],
  }))
  const chevron = (path: Path, hex: string, a: number, z: number) => {
    const [p, q, r] = flatten(path.d)[0]!.ring as [Point, Point, Point]
    return [
      [p, q],
      [q, r],
    ].map((line): Piece => ({
      z,
      d: 0,
      s: [{ p: [pack(line as Ring, 0)], s: color(hex), w: 14.5, a, o: 1 }],
    }))
  }
  return [
    ...armPieces,
    ...facets,
    ...chevron(middle, langit, 0.45, 30),
    ...chevron(bottom, royal, 0.3, 0),
  ]
}

const logos = [
  { width: 1140, height: 1140, pieces: himatif() },
  { width: 1080, height: 922, pieces: kabinet() },
]
const numbers = logos.flatMap(({ pieces }) =>
  pieces.flatMap((piece) => piece.s.flatMap((s) => s.p)),
)
if (numbers.some((ring) => ring.length < 4 || ring.some(Number.isNaN)))
  throw new Error('Kepingan rusak')

const target = 'src/features/landing/logo-stage/pieces.json'
writeFileSync(target, `${JSON.stringify({ colors, logos })}\n`)
console.log(logos.map((logo) => `${logo.pieces.length} keping`).join(', '), '→', target)
