import type { Point, Ring } from './polygon.ts'

/**
 * Titik sudut. `side` menandai sisi menuju titik berikutnya: nomor sisi garis logo, atau negatif
 * jika sisi itu bekas potongan. `inner` = sisi yang bukan tepi logo.
 */
export type Corner = { at: Point; side: number; inner: boolean }
/** Satu kepingan: penampangnya, dan muka depannya yang lebih kecil karena tepi miring. */
export type Fragment = { outline: Corner[]; top: Corner[] }
/** Garis potong: titik dengan a*x + b*y <= c ada di dalam. */
type Cut = readonly [a: number, b: number, c: number]
type Cell = { cuts: Cut[]; box: Box }
type Box = readonly [left: number, top: number, right: number, bottom: number]

const boxOf = (ring: Ring): Box => {
  const [xs, ys] = [ring.map(([x]) => x), ring.map(([, y]) => y)]
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]
}

/** Memotong bidang dengan satu garis (Sutherland-Hodgman). */
function slice(corners: Corner[], [a, b, c]: Cut, side: number): Corner[] {
  return corners.flatMap((from, i) => {
    const to = corners[(i + 1) % corners.length]!
    const [d0, d1] = [from, to].map(({ at: [x, y] }) => a * x + b * y - c) as Point
    const out = d0 <= 0 ? [from] : []
    if (d0 <= 0 !== d1 <= 0) {
      const t = d0 / (d0 - d1)
      const at: Point = [
        from.at[0] + (to.at[0] - from.at[0]) * t,
        from.at[1] + (to.at[1] - from.at[1]) * t,
      ]
      out.push(d0 <= 0 ? { at, side, inner: true } : { ...from, at })
    }
    return out
  })
}

/**
 * Membuang titik yang berimpit dan duri, yaitu garis yang pergi lalu kembali di tempat yang sama.
 * Duri muncul saat bidang cekung terpotong menjadi dua.
 */
function clean(corners: Corner[]): Corner[] {
  const bad = corners.findIndex(({ at: [x, y] }, i) => {
    const [px, py] = corners.at(i - 1)!.at
    const [nx, ny] = corners[(i + 1) % corners.length]!.at
    const [ax, ay, bx, by] = [x - px, y - py, nx - x, ny - y]
    const [la, lb] = [Math.hypot(ax, ay), Math.hypot(bx, by)]
    if (lb < 0.3) return true
    return ax * bx + ay * by < 0 && Math.abs(ax * by - ay * bx) < 0.02 * la * lb
  })
  if (bad < 0) return corners
  const rest = corners.filter((_, i) => i !== bad)
  return rest.length > 2 ? clean(rest) : []
}

/** Membagi sebuah kotak menjadi sel Voronoi berukuran kira-kira `size`, sengaja tidak seragam. */
function voronoi([left, top, right, bottom]: Box, size: number, next: () => number): Cell[] {
  const seeds: Ring = []
  for (let y = top - size; y < bottom + size; y += size)
    for (let x = left - size; x < right + size; x += size) {
      const place = (): Point => [x + next() * size, y + next() * size]
      seeds.push(place())
      // Sebagian petak berisi dua titik, supaya ada kepingan yang jauh lebih kecil.
      if (next() < 0.45) seeds.push(place())
    }
  const far = size * 2
  const wide: Ring = [
    [left - far, top - far],
    [right + far, top - far],
    [right + far, bottom + far],
    [left - far, bottom + far],
  ]
  return seeds.map(([x, y]) => {
    let shape = wide.map((at): Corner => ({ at, side: 0, inner: false }))
    const cuts = seeds
      .map(([ox, oy]) => ({ ox, oy, length: Math.hypot(ox - x, oy - y) }))
      .filter(({ length }) => length > 0 && length < size * 3.5)
      .sort((p, q) => p.length - q.length)
      .flatMap(({ ox, oy, length }): Cut[] => {
        const [a, b] = [(ox - x) / length, (oy - y) / length]
        const cut: Cut = [a, b, (a * (ox + x) + b * (oy + y)) / 2]
        // Hanya garis yang benar-benar membatasi sel yang dipakai.
        if (shape.every(({ at }) => a * at[0] + b * at[1] <= cut[2])) return []
        shape = slice(shape, cut, 0)
        return [cut]
      })
    return { cuts, box: boxOf(shape.map(({ at }) => at)) }
  })
}

/** Memecah bidang tanpa lubang menjadi kepingan kecil. */
export function fracture({ outline, top }: Fragment, size: number, next: () => number): Fragment[] {
  const box = boxOf(outline.map(({ at }) => at))
  // Bidang yang sudah kecil dibiarkan utuh.
  if (Math.max(box[2] - box[0], box[3] - box[1]) < size * 1.5) return [{ outline, top }]
  return voronoi(box, size, next)
    .filter(({ box: b }) => b[0] < box[2] && b[2] > box[0] && b[1] < box[3] && b[3] > box[1])
    .map(({ cuts }) => {
      const inside = (corners: Corner[]) =>
        clean(cuts.reduce((shape, cut, i) => slice(shape, cut, -1 - i), corners))
      return { outline: inside(outline), top: inside(top) }
    })
    .filter((fragment) => fragment.outline.length > 2)
}
