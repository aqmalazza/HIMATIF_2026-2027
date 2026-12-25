import data from './pieces.json'

/*
 * Menyusun kepingan logo menjadi benda 3D: muka depan, tepi miring yang membulat, sisi, dan muka
 * belakang. Tepi miring itulah yang menangkap cahaya sehingga kepingannya tampak mengilap.
 */
type Part = {
  z: number
  d: number
  b: number
  m: number
  c: number | number[]
  r: number[][]
  t: number[]
}

export type Geometry = {
  positions: Float32Array
  /** Arah permukaan (x, y, z) dan bahan. */
  normals: Int8Array
  colors: Uint8Array
  bodies: Uint8Array
  triangles: Uint16Array
  /** Rangka garis logo. */
  lines: Uint16Array
  /** Tiga baris data tiap kepingan: tempat asal, arah terpencar, dan putaran. */
  table: Float32Array
  bodyCount: number
}

export const logoSizes = data.logos.map(({ width, height }) => ({ width, height }))

const palette = data.colors.map((hex) =>
  [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)),
) as [number, number, number][]

/** Bilangan acak yang urutannya selalu sama, supaya arah pencarannya bisa diatur dan diuji. */
function random(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
}

function colorAt(c: Part['c'], x: number, y: number) {
  if (typeof c === 'number') return palette[c]!
  const [x0, y0, from, x1, y1, to] = c as [number, number, number, number, number, number]
  const [dx, dy] = [x1 - x0, y1 - y0]
  const t = Math.min(1, Math.max(0, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy)))
  return palette[from]!.map((v, i) => v + (palette[to]![i]! - v) * t)
}

export function buildGeometry(): Geometry {
  const positions: number[] = []
  const normals: number[] = []
  const colors: number[] = []
  const owners: number[] = []
  const triangles: number[] = []
  const lines: number[] = []
  const next = random(26)
  const bodies = data.logos.flatMap(({ bodies: parts, width, height }, logo) =>
    (parts as Part[][]).map((body) => ({ body, logo, width, height })),
  )
  const table = new Float32Array(bodies.length * 12)

  bodies.forEach(({ body, logo, width, height }, owner) => {
    const base = body[0]!
    const outline = base.r[0]!
    const [xs, ys] = [0, 1].map((k) => outline.filter((_, i) => i % 2 === k)) as [
      number[],
      number[],
    ]
    const cx = (Math.min(...xs) + Math.max(...xs)) / 2
    const cy = (Math.min(...ys) + Math.max(...ys)) / 2
    const cz = base.z - base.d / 2

    for (const part of body) {
      const vertex = (x: number, y: number, z: number, nx: number, ny: number, nz: number) => {
        positions.push(x - cx, y - cy, z - cz)
        normals.push(nx * 127, ny * 127, nz * 127, part.m)
        colors.push(...colorAt(part.c, x, y), part.m === 2 ? 120 : 255)
        owners.push(owner)
        return owners.length - 1
      }
      const quad = (a: number, b: number, c: number, d: number) => triangles.push(a, b, c, b, d, c)
      const isBase = part === base
      const [front, shoulder, back] = [part.z, part.z - part.b, part.z - part.d]
      const caps: number[][] = [[], []]

      for (const ring of part.r) {
        const count = ring.length / 2
        const at = (i: number) => {
          const j = ((i + count) % count) * 2
          return [ring[j]!, ring[j + 1]!] as const
        }
        const edges = Array.from({ length: count }, (_, i) => {
          const [[ax, ay], [bx, by]] = [at(i), at(i + 1)]
          const length = Math.hypot(bx - ax, by - ay) || 1
          return [(by - ay) / length, (ax - bx) / length] as const
        })
        const corners = edges.map((after, i) => {
          const before = edges[(i + count - 1) % count]!
          const dot = before[0] * after[0] + before[1] * after[1]
          const [sx, sy] = [before[0] + after[0], before[1] + after[1]]
          const length = Math.hypot(sx, sy) || 1
          const reach = part.b * Math.min(1.3, 1 / (1 + dot))
          const [x, y] = at(i)
          return {
            x,
            y,
            // Titik yang sama di muka depan, digeser ke dalam selebar tepi miring.
            inX: x - sx * reach,
            inY: y - sy * reach,
            smooth: dot > 0.8 ? ([sx / length, sy / length] as const) : undefined,
          }
        })
        for (const { x, y, inX, inY } of corners) {
          caps[0]!.push(vertex(inX, inY, front, 0, 0, 1))
          if (isBase) caps[1]!.push(vertex(x, y, back, 0, 0, -1))
        }
        edges.forEach((flat, i) => {
          const [a, b] = [corners[i]!, corners[(i + 1) % count]!]
          const [na, nb] = [a.smooth ?? flat, b.smooth ?? flat]
          const topA = vertex(a.inX, a.inY, front, 0, 0, 1)
          const topB = vertex(b.inX, b.inY, front, 0, 0, 1)
          const sideA = vertex(a.x, a.y, shoulder, na[0], na[1], 0)
          const sideB = vertex(b.x, b.y, shoulder, nb[0], nb[1], 0)
          const backA = vertex(a.x, a.y, back, na[0], na[1], 0)
          const backB = vertex(b.x, b.y, back, nb[0], nb[1], 0)
          quad(topA, topB, sideA, sideB)
          quad(sideA, sideB, backA, backB)
          if (!isBase) return
          lines.push(sideA, sideB, backA, backB)
          if (!a.smooth) lines.push(sideA, backA)
        })
      }
      for (const cap of caps) if (cap.length) triangles.push(...part.t.map((i) => cap[i]!))
    }

    const angle = Math.atan2(cy - height / 2, cx - width / 2) + (next() - 0.5) * 1.2
    const reach = 0.16 + next() * 0.3
    const axis = [next() - 0.5, next() - 0.5, (next() - 0.5) * 0.6]
    const length = Math.hypot(...axis)
    table.set([cx - width / 2, cy - height / 2, cz, logo], owner * 4)
    table.set(
      [Math.cos(angle) * reach, Math.sin(angle) * reach, next() * 1.15 - 0.6, next()],
      (bodies.length + owner) * 4,
    )
    table.set([...axis.map((v) => v / length), 0.7 + next() * 0.9], (bodies.length * 2 + owner) * 4)
  })

  if (owners.length > 65535) throw new Error('Kepingan logo terlalu rinci')
  return {
    positions: new Float32Array(positions),
    normals: new Int8Array(normals),
    colors: new Uint8Array(colors),
    bodies: new Uint8Array(owners),
    triangles: new Uint16Array(triangles),
    lines: new Uint16Array(lines),
    table,
    bodyCount: bodies.length,
  }
}
