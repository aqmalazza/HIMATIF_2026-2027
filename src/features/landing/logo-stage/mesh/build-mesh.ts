import { REACH } from '../config'
import { random } from '@/components/motion/math'
import { extrude } from './extrude'
import { colorAt, logos, unpack } from './pieces'

/** Banyaknya texel data tiap kepingan, dan lebar teksturnya. */
export const TEXELS = 4
export const TABLE_WIDTH = 256
/** Nomor bahan untuk bekas pecahan. Bahan lainnya ada di pieces.ts. */
const CORE = 3
/** Banyaknya kepingan yang disusun dalam satu langkah. */
const STEP = 12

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
  /** Warna rangka garis. Tanpa warna (alfa 0) berarti memakai warna garis tema. */
  frameTints: Uint8Array<ArrayBuffer>
}

export const logoSizes = logos.map(({ width, height }) => ({ width, height }))

/**
 * Menyusun semua kepingan logo menjadi benda 3D. Dikerjakan bertahap supaya halaman tidak
 * tersendat: tiap langkah mengembalikan kemajuannya (0 sampai 1), dan hasilnya di akhir.
 */
export function* buildMesh(): Generator<number, Mesh> {
  const next = random(26)
  const positions: number[] = []
  const normals: number[] = []
  const colors: number[] = []
  const owners: number[] = []
  const triangles: number[] = []
  const table: number[] = []
  const frame: number[] = []
  const frameTints: number[] = []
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
    // Badan logo tampil dengan seluruh tebalnya, elemen lain cukup garis mukanya.
    if (style.f)
      for (const [x, y, z] of style.f === 2 ? solid.outline : solid.contour) {
        frame.push(x - mx, y - my, z, logo)
        frameTints.push(...colorAt(style.c, x, y), logo ? 255 : 0)
      }

    const [x, y] = [cx - mx, cy - my]
    const angle = Math.atan2(y, x) + (next() - 0.5) * 1.6
    // Yang di tepi sudah jauh dari tengah, jadi arahnya keluar dan jaraknya ikut sedikit bertambah.
    const reach = (REACH.near + REACH.far * next()) * mx * 2 + 0.15 * Math.hypot(x, y)
    const axis = [next() - 0.5, next() - 0.5, (next() - 0.5) * 0.7]
    const length = Math.hypot(...axis) || 1
    // Elemen terdepan lepas lebih dulu, baru piringan dan cincin di belakangnya.
    const delay = 0.4 * next() + 0.6 * (1 - Math.min(1, Math.max(0, style.z) / 100))
    table.push(x, y, cz, logo)
    table.push(Math.cos(angle) * reach, Math.sin(angle) * reach, next() * 2 - 1, delay)
    table.push(...axis.map((v) => v / length), 0.7 + next() * 1.5)
    // Ukurannya saat melayang, belokan jalurnya, setengah tebalnya, dan satu bilangan acak. Elemen
    // besar mengecil dan elemen kecil seperti pin cip membesar, supaya semuanya terlihat jelas.
    const size = (150 / Math.max(right - left, bottom - top)) ** 0.25
    table.push(Math.min(1.6, Math.max(0.75, size)), (next() - 0.5) * 0.6, style.d / 2, next())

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
    frameTints: new Uint8Array(frameTints),
  }
}
