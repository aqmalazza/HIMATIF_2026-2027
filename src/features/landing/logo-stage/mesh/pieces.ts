import data from './pieces.json'

/*
 * Kepingan logo dari scripts/pecah-logo.mts, dalam bentuk ringkas supaya unduhannya kecil.
 */
export type Style = {
  /** Tinggi muka depan, tebal, dan lebar tepi miring. */
  z: number
  d: number
  b: number
  /** Bahan: 0 cat, 1 logam putih, 2 akrilik. */
  m: number
  /** Nomor warna, atau gradasi: x0, y0, warna0, x1, y1, warna1. */
  c: number | number[]
  /** Rangka garisnya: 2 seluruh tebalnya, 1 hanya garis mukanya. Kosong berarti tanpa garis. */
  f?: 1 | 2
}
/**
 * Kepingan dalam bentuk ringkas. Koordinatnya selisih antartitik dalam satuan setengah. Segitiga
 * (`t`) hanya ada jika bidangnya cekung atau berlubang.
 */
type PackedShard = {
  /** Nomor gaya, dan sisi mana saja yang bekas pecahan (satu bit tiap sisi). */
  g: number
  i: number
  /** Penampang: garis luar lalu lubangnya. */
  r: number[][]
  t?: number[]
  /**
   * Muka depan, dan nomor sisi penampang yang sejajar dengan tiap sisinya. Nomor yang melebihi
   * banyaknya sudut berarti sisi itu bertumpu pada satu sudut penampang. 0 jika seluruh kepingan
   * ada di tepi miring logo. Tanpa nomor sisi, muka depannya sebangun dengan penampangnya.
   */
  u?: { r: number[][]; s?: number[][]; t?: number[] } | 0
  /** Seberapa rendah tiap titik penampang dari muka depan, dalam satuan setengah. */
  d?: number[]
}
/** Bidang datar beserta nomor titik tiap segitiganya, berurutan dari cincin pertama. */
type Plate = { rings: [x: number, y: number][][]; triangles: number[] }

export type Shard = {
  style: Style
  section: Plate
  /** Muka depan. Kosong jika seluruh kepingan ada di tepi miring logo. */
  top?: Plate & { sideOf: (ring: number, corner: number) => number }
  /** Apakah sisi ke-i dari garis luar adalah bekas pecahan. */
  isInner: (side: number) => boolean
  /** Seberapa rendah titik ke-i dari muka depan, karena jatuh di tepi miring logo. */
  drop: (corner: number) => number
}

export const logos = data.logos.map(({ width, height, shards }) => ({
  width,
  height,
  shards: shards as PackedShard[],
}))

function plate(rings: number[][], triangles?: number[]): Plate {
  return {
    rings: rings.map((ring) => {
      let [x, y] = [0, 0]
      return Array.from({ length: ring.length / 2 }, (_, i) => {
        x += ring[i * 2]! / 2
        y += ring[i * 2 + 1]! / 2
        return [x, y]
      })
    }),
    // Bidang cembung cukup dibagi dari titik pertamanya.
    triangles:
      triangles ??
      Array.from({ length: rings[0]!.length / 2 - 2 }, (_, i) => [0, i + 1, i + 2]).flat(),
  }
}

export function unpack({ g, i: inner, r, t, u, d }: PackedShard): Shard {
  const section = plate(r, t)
  const sides = u ? u.s : undefined
  return {
    style: data.styles[g]! as Style,
    section,
    top:
      u === 0
        ? undefined
        : {
            ...(u ? plate(u.r, u.s ? u.t : section.triangles) : section),
            sideOf: (ring, corner) => sides?.[ring]![corner] ?? corner,
          },
    isInner: (side) => Boolean(inner & (1 << side)),
    drop: (corner) => (d?.[corner] ?? 0) / 2,
  }
}

const palette = data.colors.map((hex) =>
  [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)),
) as [number, number, number][]

export function colorAt(c: Style['c'], x: number, y: number) {
  if (typeof c === 'number') return palette[c]!
  const [x0, y0, from, x1, y1, to] = c as [number, number, number, number, number, number]
  const [dx, dy] = [x1 - x0, y1 - y0]
  const t = Math.min(1, Math.max(0, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy)))
  return palette[from]!.map((v, i) => v + (palette[to]![i]! - v) * t)
}
