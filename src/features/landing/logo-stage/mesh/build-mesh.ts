import { random } from '../math'
import { scatterDust, type Dust, type DustSource } from './dust'
import { extrude } from './extrude'
import { colorAt, logos, unpack } from './pieces'

/** Banyaknya texel data tiap kepingan, dan lebar teksturnya. */
export const TEXELS = 4
export const TABLE_WIDTH = 256
/** Nomor bahan untuk bekas pecahan. Bahan lainnya ada di pieces.ts. */
const CORE = 3
/** Banyaknya kepingan yang disusun dalam satu langkah. */
const STEP = 120

export type Mesh = {
  positions: Float32Array<ArrayBuffer>
  /** Arah permukaan (x, y, z) dan bahan. */
  normals: Int8Array<ArrayBuffer>
  colors: Uint8Array<ArrayBuffer>
  /** Nomor kepingan tiap titik. */
  owners: Uint16Array<ArrayBuffer>
  triangles: Uint32Array<ArrayBuffer>
  /** Tempat asal, arah terpencar, putaran, dan sifat tiap kepingan. */
  table: Float32Array<ArrayBuffer>
  shardCount: number
  /** Rangka garis logo: x, y, z, nomor logo. */
  frame: Float32Array<ArrayBuffer>
  dust: Dust
}

export const logoSizes = logos.map(({ width, height }) => ({ width, height }))

/**
 * Menyusun semua kepingan logo menjadi benda 3D. Dikerjakan bertahap supaya halaman tidak
 * tersendat: tiap langkah mengembalikan kemajuannya (0 sampai 1), dan hasilnya di akhir.
 */
export function* buildMesh(dustCount: number): Generator<number, Mesh> {
  const next = random(26)
  const positions: number[] = []
  const normals: number[] = []
  const colors: number[] = []
  const owners: number[] = []
  const triangles: number[] = []
  const table: number[] = []
  const frame: number[] = []
  const surface: DustSource[] = []
  const work = logos.flatMap(({ width, height, shards }, logo) =>
    shards.map((packed) => ({ packed, logo, mx: width / 2, my: height / 2 })),
  )

  for (const [index, { packed, logo, mx, my }] of work.entries()) {
    const shard = unpack(packed)
    const { style, section } = shard
    const solid = extrude(shard)
    const [xs, ys] = [0, 1].map((k) => section.rings[0]!.map((point) => point[k]!)) as [
      number[],
      number[],
    ]
    const [left, right, top, bottom] = [
      Math.min(...xs),
      Math.max(...xs),
      Math.min(...ys),
      Math.max(...ys),
    ]
    const [cx, cy, cz] = [(left + right) / 2, (top + bottom) / 2, style.z - style.d / 2]

    const vertex = (
      [x, y, z]: readonly [number, number, number],
      [nx, ny, nz]: readonly [number, number, number],
      material: number,
    ) => {
      positions.push(x - cx, y - cy, z - cz)
      normals.push(nx * 127, ny * 127, nz * 127, material)
      colors.push(...colorAt(style.c, x, y), 255)
      return owners.push(index) - 1
    }
    const first = owners.length
    for (const point of solid.front) vertex(point, solid.frontNormal, style.m)
    for (const point of solid.back) vertex(point, [0, 0, -1], style.m)
    for (const corner of solid.frontTriangles) triangles.push(first + corner)
    // Muka belakang diputar urutannya, karena menghadap ke arah sebaliknya.
    const behind = first + solid.front.length
    for (const corner of solid.backTriangles.toReversed()) triangles.push(behind + corner)
    for (const { points, normals: directions, core } of solid.sides) {
      const start = owners.length
      points.forEach((point, i) => vertex(point, directions[i]!, core ? CORE : style.m))
      for (let i = 1; i < points.length - 1; i++) triangles.push(start, start + i + 1, start + i)
    }
    if (style.body) for (const [x, y, z] of solid.outline) frame.push(x - mx, y - my, z, logo)
    surface.push({ solid, color: style.c, logo, mx, my })

    const [x, y] = [cx - mx, cy - my]
    const angle = Math.atan2(y, x) + (next() - 0.5) * 1.5
    const reach = 0.07 + next() ** 0.65 * 0.47
    const axis = [next() - 0.5, next() - 0.5, (next() - 0.5) * 0.7]
    const length = Math.hypot(...axis) || 1
    // Kepingan di tepi logo lepas lebih dulu daripada yang di tengah.
    const delay = 0.55 * next() + 0.45 * (1 - Math.min(1, Math.hypot(x, y) / mx))
    table.push(x, y, cz, logo)
    table.push(Math.cos(angle) * reach, Math.sin(angle) * reach, next() * 1.3 - 0.75, delay)
    table.push(...axis.map((v) => v / length), 1.2 + next() * 2.4)
    // Ukurannya saat melayang, belokan jalurnya, panjang asalnya, dan satu bilangan acak.
    const extent = Math.max(right - left, bottom - top, style.d)
    table.push(0.3 + next() ** 1.5 * 0.6, (next() - 0.5) * 0.5, extent, next())

    if (index % STEP === STEP - 1) yield (index + 1) / work.length
  }

  // Baris terakhir tekstur dipenuhi, karena ukurannya harus persegi panjang.
  const rows = Math.ceil((work.length * TEXELS) / TABLE_WIDTH)
  const padded = new Float32Array(rows * TABLE_WIDTH * 4)
  padded.set(table)
  return {
    positions: new Float32Array(positions),
    normals: new Int8Array(normals),
    colors: new Uint8Array(colors),
    owners: new Uint16Array(owners),
    triangles: new Uint32Array(triangles),
    table: padded,
    shardCount: work.length,
    frame: new Float32Array(frame),
    dust: scatterDust(surface, dustCount, next),
  }
}
