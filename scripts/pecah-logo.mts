/*
 * Memecah kedua logo SVG menjadi kepingan 3D untuk animasi bongkar pasang di hero.
 * Jalankan ulang hanya jika logonya berganti: node scripts/pecah-logo.mts
 */
import { readFileSync, writeFileSync } from 'node:fs'
import earcut from 'earcut'

type Point = [number, number]
type Ring = Point[]
/** Bahan: 0 enamel mengilap, 1 logam, 2 kaca. */
type Material = 0 | 1 | 2
/** Satu bidang yang ditebalkan. `z` = tinggi muka depannya, `d` = tebal, `b` = lebar tepi miring. */
type Part = {
  z: number
  d: number
  b: number
  m: Material
  /** Nomor warna di `colors`, atau gradasi: x0, y0, warna0, x1, y1, warna1. */
  c: number | number[]
  /** Garis luar lalu lubangnya, tiap cincin berupa [x, y, x, y, ...]. */
  r: number[][]
  /** Segitiga muka depan: nomor titik, berurutan dari cincin pertama. */
  t: number[]
}
/** Benda kaku yang bergerak sendiri. Bagian pertama adalah badannya, sisanya menempel di atasnya. */
type Body = Part[]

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

const area = (r: Ring) =>
  r.reduce((sum, [x, y], i) => {
    const [nx, ny] = r[(i + 1) % r.length]!
    return sum + (x * ny - nx * y) / 2
  }, 0)

/** Merapikan cincin: titik berlebih dibuang, dan arahnya diseragamkan (lubang berlawanan arah). */
function tidy(ring: Ring, hole: boolean, tolerance: number): Ring {
  const points = simplify(ring, tolerance)
    .map(([x, y]): Point => [Math.round(x * 2) / 2, Math.round(y * 2) / 2])
    .filter(([x, y], i, all) => {
      const [px, py] = all[(i + all.length - 1) % all.length]!
      return Math.hypot(x - px, y - py) > 0.6
    })
  return area(points) > 0 === hole ? points.reverse() : points
}

type Style = Omit<Part, 'r' | 't'>
function part(rings: Ring[], style: Style, tolerance = 0.5): Part {
  const r = rings.map((ring, i) => tidy(ring, i > 0, tolerance)).filter((ring) => ring.length > 2)
  const holes = r.slice(0, -1).map((_, i) => r.slice(0, i + 1).flat().length)
  return { ...style, r: r.map((ring) => ring.flat()), t: earcut(r.flat(2), holes) }
}

/** Mengubah garis menjadi pita selebar `width`. */
function ribbon(line: Ring, width: number, closed: boolean): Ring[] {
  const p = line.filter(([x, y], i) => {
    const [px, py] = line[i - 1] ?? (closed ? line.at(-1)! : [Infinity, 0])
    return Math.hypot(x - px, y - py) > 0.01
  })
  const normal = (i: number): Point | undefined => {
    if (!closed && (i < 0 || i >= p.length - 1)) return
    const [a, b] = [p[(i + p.length) % p.length]!, p[(i + 1) % p.length]!]
    const length = Math.hypot(b[0] - a[0], b[1] - a[1])
    return [(b[1] - a[1]) / length, (a[0] - b[0]) / length]
  }
  const side = (sign: number) =>
    p.map(([x, y], i): Point => {
      const next = normal(i) ?? normal(i - 1)!
      const before = normal(i - 1) ?? next
      const miter = ((sign * width) / 2) * (1 / (1 + before[0] * next[0] + before[1] * next[1]))
      return [x + (before[0] + next[0]) * miter, y + (before[1] + next[1]) * miter]
    })
  const [left, right] = [side(1), side(-1)]
  if (!closed) return [[...left, ...right.reverse()]]
  return Math.abs(area(left)) > Math.abs(area(right)) ? [left, right] : [right, left]
}

const arc = (cx: number, cy: number, radius: number, from: number, to: number, steps: number) =>
  Array.from({ length: steps + 1 }, (_, i): Point => {
    const angle = from + ((to - from) * i) / steps
    return [cx + radius * Math.cos(angle), cy + radius * Math.sin(angle)]
  })

/** Cincin atau piringan logo HIMATIF, dibagi rata menjadi beberapa juring. */
function sectors(inner: number, outer: number, count: number, turn: number, style: Style) {
  return Array.from({ length: count }, (_, i): Body => {
    const from = turn + (i * 2 * Math.PI) / count
    const to = from + (2 * Math.PI) / count
    const steps = Math.ceil(96 / count)
    const back = inner ? arc(570, 570, inner, to, from, steps) : [[570, 570] as Point]
    return [part([[...arc(570, 570, outer, from, to, steps), ...back]], style, 0.05)]
  })
}

const centre = (ring: Ring) =>
  [0, 1].map((k) => ring.reduce((sum, p) => sum + p[k]!, 0) / ring.length) as Point

type Path = { d: string; get: (name: string) => string | undefined }
const pathsOf = (file: string): Path[] =>
  [...readFileSync(file, 'utf8').matchAll(/<path\b([^>]*)>/g)].map(([, attributes]) => {
    const get = (name: string) => attributes!.match(new RegExp(`(?:^|\\s)${name}="([^"]*)"`))?.[1]
    return { d: get('d')!, get }
  })

const LETTER: Style = { z: 13, d: 14, b: 3, m: 1, c: WHITE }
const CIRCUIT: Style = { z: 14, d: 15, b: 2, m: 1, c: WHITE }
const TRACE: Style = { z: 43, d: 6, b: 1.5, m: 0, c: NAVY }

function himatif(): Body[] {
  // 0 lingkaran, 1 salinan untuk mask, 2 cincin putih; sisanya isi logo sesuai urutan di berkas.
  const paths = pathsOf('public/images/logo-himatif.svg')
  const at = (start: string) => {
    const found = paths.find((path) => path.d.startsWith(start))
    if (!found) throw new Error(`Bagian logo tidak ditemukan: ${start}`)
    return found
  }
  const enamel: Style = { z: 0, d: 120, b: 5, m: 0, c: NAVY }
  const rim = sectors(537, 570, 6, 0.2, { z: 18, d: 156, b: 9, m: 1, c: WHITE })
  const band = sectors(331, 537, 8, 0.05, enamel)
  const core = sectors(0, 331, 5, 0.4, enamel)

  // Tulisan melingkar menempel di juring tempatnya. Cincin di dalam huruf lain adalah lubangnya.
  const glyphs = flatten(paths.at(-1)!.d).map(({ ring }) => ring)
  for (const ring of glyphs.filter((r) => !glyphs.some((o) => o !== r && contains(o, r[0]!)))) {
    const holes = glyphs.filter((r) => r !== ring && contains(ring, r[0]!))
    const [x, y] = centre(ring)
    const turn = (Math.atan2(y - 570, x - 570) - 0.05 + 4 * Math.PI) % (2 * Math.PI)
    band[Math.floor((turn / (2 * Math.PI)) * band.length)]!.push(
      part([ring, ...holes], LETTER, 0.9),
    )
  }

  // Jalur sirkuit putih di kiri dan kanan bohlam.
  const circuits: [Body, Body] = [[], []]
  for (const start of [
    'M330.074',
    'M340.366',
    'M820.218',
    'M371.777 723.78C',
    'M788.807',
    'M379.463 870.475C',
    'M781.121',
  ])
    for (const { ring, closed } of flatten(at(start).d))
      circuits[centre(ring)[0] < 570 ? 0 : 1].push(part(ribbon(ring, 7, closed), CIRCUIT))

  // Bohlam diiris mendatar. Jalur di atasnya ikut terpotong di tempat yang sama.
  const bulb = flatten(at('M570 255.891').d)[0]!.ring
  const cuts = [250, 400, 520, 640, 800]
  const traces = ['M484.989', 'M471.223', 'M484.589', 'M570 451.374', 'M533.911 725.584']
    .flatMap((start) => flatten(at(start).d))
    .map(({ ring }) => ring)
  const nodes = ['M484.99 ', 'M662.761', 'M569.999', 'M464.405', 'M675.594', 'M477.771', 'M662.227']
    .flatMap((start) => flatten(at(start).d))
    .map(({ ring }) => ring)
  const slices = cuts.slice(1).map((bottom, i): Body => {
    const top = cuts[i]!
    const inside = ([, y]: Point) => y >= top && y <= bottom
    const slice = cut(cut(bulb, 0, 1, top), 0, -1, -bottom)
    const clipped = traces.flatMap((line) => {
      const out: Ring[] = []
      line.slice(1).forEach((q, k) => {
        const p = line[k]!
        const [a, b] = [p, q].map(([x, y]): Point => [x, Math.min(bottom, Math.max(top, y))])
        if ((p[1] === q[1] && !inside(p)) || Math.hypot(a![0] - b![0], a![1] - b![1]) < 1) return
        const last = out.at(-1)?.at(-1)
        if (last && last[0] === a![0] && last[1] === a![1]) out.at(-1)!.push(b!)
        else out.push([a!, b!])
      })
      return out
    })
    return [
      part([slice], { z: 38, d: 42, b: 5, m: 1, c: WHITE }),
      ...clipped.map((line) => part(ribbon(line, 7, false), TRACE)),
      ...nodes
        .filter((ring) => inside(centre(ring)))
        .flatMap((ring) => [
          part([ring], { ...TRACE, z: 44, b: 1 }),
          part(ribbon(ring, 7, true), { ...TRACE, z: 46, d: 8, b: 1.5 }),
        ]),
    ]
  })

  // Cip di tengah bohlam.
  const chip = ['M624.468', 'M616.782', 'M547.945', 'M602.881', 'M554.294', 'M579.089']
  const chipParts = chip.flatMap((start, i): Part[] => {
    const path = at(start)
    const width = Number(path.get('stroke-width') ?? 0)
    const fill = path.get('fill')
    const z = 62 + i * 2.5
    return flatten(path.d).flatMap(({ ring, closed }) => [
      ...(fill
        ? [
            part(
              [ring],
              {
                z,
                d: i ? 3 : 28,
                b: i ? 0.6 : 4,
                m: fill === 'white' ? 1 : 0,
                c: color(fill === 'white' ? '#ffffff' : fill),
              },
              0.3,
            ),
          ]
        : []),
      ...(width
        ? [part(ribbon(ring, width + 1, closed), { z: z + 1, d: 3, b: 0.4, m: 0, c: NAVY }, 0.3)]
        : []),
    ])
  })

  return [...rim, ...band, ...core, ...circuits, ...slices, chipParts]
}

function kabinet(): Body[] {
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
    const count = 5
    return Array.from({ length: count }, (_, i): Body => {
      const [from, till] = [i, i + 1].map((n) => mid + low + ((high - low) * n) / count) as Point
      const section = cut(
        cut(ring, -Math.sin(from), Math.cos(from), -Math.sin(from) * cx + Math.cos(from) * cy),
        Math.sin(till),
        -Math.cos(till),
        Math.sin(till) * cx - Math.cos(till) * cy,
      )
      const [vx, vy] = [end[0]! - sx, end[1]! - sy]
      const along = section.map(([x, y]) => ((x - sx) * vx + (y - sy) * vy) / (vx * vx + vy * vy))
      const [t0, t1] = [Math.min(...along), Math.max(...along)]
      const g = [t0, t1].flatMap((t) => [
        Math.round(sx + vx * t),
        Math.round(sy + vy * t),
        mix(to, t),
      ])
      return [part([section], { z: 62, d: 124, b: 15, m: 0, c: g }, 0.3)]
    })
  })

  const glass = (rings: Ring[], hex: string, z: number, d: number): Body => [
    part(rings, { z, d, b: 5, m: 2, c: color(hex) }, 0.1),
  ]
  const chevron = (path: Path, hex: string, z: number) =>
    glass(ribbon(flatten(path.d)[0]!.ring, 16, false), hex, z, 34)
  return [
    ...armPieces,
    chevron(bottom, royal, -10),
    chevron(middle, langit, 34),
    glass([flatten(rhombus.d)[0]!.ring.slice(0, 4)], cyan, 82, 38),
  ]
}

const logos = [
  { width: 1140, height: 1140, bodies: himatif() },
  { width: 1080, height: 922, bodies: kabinet() },
]
for (const { r, t } of logos.flatMap(({ bodies }) => bodies.flat()))
  if (!r.length || !t.length || r.flat().some(Number.isNaN)) throw new Error('Kepingan rusak')

const target = 'src/features/landing/logo-stage/pieces.json'
writeFileSync(target, `${JSON.stringify({ colors, logos })}\n`)
console.log(
  logos.map(({ bodies }) => `${bodies.length} keping, ${bodies.flat().length} bagian`).join(', '),
  '→',
  target,
)
