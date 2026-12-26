import type { Corner, Fragment } from './fracture.ts'
import { area, ribbon, simplify, tidy, type Point, type Ring } from './polygon.ts'

/** Cara menebalkan satu bidang. */
export type Style = {
  /** Tinggi muka depan, tebal, dan lebar tepi miring. */
  z: number
  d: number
  b: number
  /** Bahan: 0 cat, 1 logam putih, 2 akrilik. */
  m: 0 | 1 | 2
  /** Warna, atau gradasi dari satu titik ke titik lain. */
  c: string | { from: Point; to: Point; colors: [string, string] }
  /** Rangka garis yang tertinggal saat terbongkar: 2 seluruh tebalnya, 1 hanya garis mukanya. */
  f?: 1 | 2
}

/**
 * Satu elemen logo: garis luarnya, lalu lubangnya. Elemen besar dibelah di antara titik-titik
 * `seeds`. Tanpa itu, elemennya tetap utuh saat logonya terbongkar.
 */
export type Part = { style: Style; rings: Fragment[]; seeds?: Ring }

/** Garis yang sama, digeser ke dalam selebar tepi miring. Sisi yang bukan tepi logo tetap di tempat. */
function inset(corners: Corner[], bevel: number): Corner[] {
  const sides = corners.map(({ at: [ax, ay], inner }, i) => {
    const [bx, by] = corners[(i + 1) % corners.length]!.at
    const length = Math.hypot(bx - ax, by - ay) || 1
    return { x: (by - ay) / length, y: (ax - bx) / length, reach: inner ? 0 : bevel }
  })
  return corners.map((corner, i) => {
    const [a, b] = [sides.at(i - 1)!, sides[i]!]
    const turn = a.x * b.y - a.y * b.x
    // Hampir segaris: cukup digeser tegak lurus.
    const [dx, dy] =
      Math.abs(turn) < 0.05
        ? [-b.x * b.reach, -b.y * b.reach]
        : [(b.reach * a.y - a.reach * b.y) / turn, (a.reach * b.x - b.reach * a.x) / turn]
    // Sudut yang sangat lancip dibatasi, supaya tidak menembus sisi seberangnya.
    const limit = Math.min(1, (bevel * 1.6) / (Math.hypot(dx, dy) || 1))
    return { ...corner, at: [corner.at[0] + dx * limit, corner.at[1] + dy * limit] }
  })
}

export const ringOf = (corners: Corner[], { b }: Style): Fragment => ({
  outline: corners,
  top: inset(corners, b),
})

/** Menyusun bagian logo dari garis luar dan lubangnya. */
export function part(rings: Ring[], style: Style, tolerance = 0.5): Part {
  const tidied = rings
    .map((ring, i) => tidy(ring, i > 0, tolerance))
    .filter((ring) => ring.length > 2)
  if (!tidied.length) throw new Error('Bidang logo terlalu kecil')
  return {
    style,
    rings: tidied.map((ring) =>
      ringOf(
        ring.map((at, side) => ({ at, side, inner: false })),
        style,
      ),
    ),
  }
}

/** Menyisipkan titik supaya tidak ada ruas yang lebih panjang dari `size`. */
const divide = (line: Ring, size: number) =>
  line.flatMap((from, i): Ring => {
    const to = line[i + 1]
    if (!to) return [from]
    const count = Math.max(1, Math.round(Math.hypot(to[0] - from[0], to[1] - from[1]) / size))
    return Array.from({ length: count }, (_, k) => [
      from[0] + ((to[0] - from[0]) * k) / count,
      from[1] + ((to[1] - from[1]) * k) / count,
    ])
  })

/** Garis bertebal `width`. Garis terbuka dipotong tiap `size` di sepanjang jalurnya, jika diisi. */
export function stroke(
  { ring, closed }: { ring: Ring; closed: boolean },
  width: number,
  style: Style,
  { tolerance = 0.5, size = Infinity } = {},
): Part[] {
  if (closed) return [part(ribbon(ring, width, true), style, tolerance)]
  const line = divide(simplify(ring, tolerance), size)
  const [band] = ribbon(line, width, false) as [Ring]
  const across = (k: number) => [band[k]!, band.at(-1 - k)!] as const
  const pieces: Part[] = []
  let start = 0
  for (let end = 1; end < line.length; end++) {
    const last = end === line.length - 1
    const length = Math.hypot(line[end]![0] - line[start]![0], line[end]![1] - line[start]![1])
    // Ruas pendek di lengkungan digabung.
    if (!last && length < size * 0.6) continue
    const steps = Array.from({ length: end - start + 1 }, (_, k) => across(start + k))
    const [one, two] = [steps.map(([left]) => left), steps.map(([, right]) => right)]
    const outline = [...one, ...two.toReversed()]
    // Sisi melintang di antara dua potongan bukan tepi logo.
    const corners = outline.map((at, side) => {
      const cross = side === one.length - 1 ? !last : side === outline.length - 1 && start > 0
      return { at, side, inner: cross }
    })
    // Arah putarannya disamakan. Nomor sisi ikut bergeser karena sisi dimulai dari titik lain.
    const turned = corners.map(({ at }, k) => ({ ...corners.at(k - 1)!, at })).toReversed()
    pieces.push({ style, rings: [ringOf(area(outline) > 0 ? corners : turned, style)] })
    start = end
  }
  return pieces
}
