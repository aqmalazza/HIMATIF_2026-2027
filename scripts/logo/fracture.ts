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

/** Garis tengah di antara satu titik potong dan setiap titik lainnya. */
const cutsAround = ([x, y]: Point, seeds: Ring) =>
  seeds.flatMap(([ox, oy]): Cut[] => {
    const length = Math.hypot(ox - x, oy - y)
    if (!length) return []
    const [a, b] = [(ox - x) / length, (oy - y) / length]
    return [[a, b, (a * (ox + x) + b * (oy + y)) / 2]]
  })

/**
 * Membelah bidang tanpa lubang menjadi satu kepingan per titik potong. Garis potongnya selalu
 * tegak lurus di tengah dua titik yang bersebelahan.
 */
export function fracture({ outline, top }: Fragment, seeds: Ring): Fragment[] {
  if (seeds.length < 2) return [{ outline, top }]
  return seeds
    .map((seed) => {
      const cuts = cutsAround(seed, seeds)
      const inside = (corners: Corner[]) =>
        clean(cuts.reduce((shape, cut, i) => slice(shape, cut, -1 - i), corners))
      return { outline: inside(outline), top: inside(top) }
    })
    .filter((fragment) => fragment.outline.length > 2)
}
