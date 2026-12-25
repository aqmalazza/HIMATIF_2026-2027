import type { Solid, Vec3 } from './extrude'
import { colorAt, type Style } from './pieces'

/** Muka depan satu kepingan, tempat debu bisa menempel. */
export type DustSource = {
  solid: Solid
  color: Style['c']
  logo: number
  mx: number
  my: number
}

/** Butir debu di permukaan logo. Baru terlihat setelah logonya terbongkar. */
export type Dust = {
  /** x, y, z, nomor logo. */
  places: Float32Array<ArrayBuffer>
  colors: Uint8Array<ArrayBuffer>
  /** Empat bilangan acak tiap butir: arah, jauh, ukuran, dan giliran. */
  seeds: Uint8Array<ArrayBuffer>
  count: number
}

/** Menebar butir merata di permukaan: bidang yang lebih luas mendapat butir lebih banyak. */
export function scatterDust(sources: DustSource[], count: number, next: () => number): Dust {
  let total = 0
  const areas = sources.flatMap((source) => {
    const { front, frontTriangles } = source.solid
    return Array.from({ length: frontTriangles.length / 3 }, (_, i) => {
      const [a, b, c] = frontTriangles.slice(i * 3, i * 3 + 3).map((corner) => front[corner]!) as [
        Vec3,
        Vec3,
        Vec3,
      ]
      total += Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]))
      return { a, b, c, source, upTo: total }
    })
  })
  const places = new Float32Array(count * 4)
  const colors = new Uint8Array(count * 4)
  const seeds = new Uint8Array(count * 4)
  let current = 0
  for (let i = 0; i < count; i++) {
    const target = ((i + next()) / count) * total
    while (current < areas.length - 1 && areas[current]!.upTo < target) current++
    const { a, b, c, source } = areas[current]!
    let [u, v] = [next(), next()]
    if (u + v > 1) [u, v] = [1 - u, 1 - v]
    const x = a[0] + (b[0] - a[0]) * u + (c[0] - a[0]) * v
    const y = a[1] + (b[1] - a[1]) * u + (c[1] - a[1]) * v
    places.set([x - source.mx, y - source.my, a[2], source.logo], i * 4)
    colors.set([...colorAt(source.color, x, y), 255], i * 4)
    seeds.set([next() * 255, next() * 255, next() * 255, next() * 255], i * 4)
  }
  return { places, colors, seeds, count }
}
