/*
 * Memecah kedua logo SVG menjadi ribuan kepingan kecil untuk animasi bongkar pasang di hero.
 * Jalankan ulang hanya jika logonya berganti atau ukuran pecahannya diubah:
 * node scripts/pecah-logo.mts
 */
import { writeFileSync } from 'node:fs'
import earcut from 'earcut'
import { fracture, type Corner, type Fragment } from './logo/fracture.ts'
import { himatif, size as himatifSize } from './logo/himatif.ts'
import { kabinet, size as kabinetSize } from './logo/kabinet.ts'
import type { Part, Style } from './logo/part.ts'
import { area, distance, type Ring } from './logo/polygon.ts'

/** Bilangan acak yang urutannya selalu sama, supaya hasilnya bisa diulang. */
let seed = 26
const next = () => (seed = (seed * 16807) % 2147483647) / 2147483647

const colors: string[] = []
const color = (hex: string) => {
  const key = hex.toLowerCase()
  if (!colors.includes(key)) colors.push(key)
  return colors.indexOf(key)
}

/** Koordinat disimpan sebagai selisih antartitik dalam satuan setengah, supaya berkasnya kecil. */
const pack = (ring: Ring) => {
  let [px, py] = [0, 0]
  return ring.flatMap(([x, y]) => {
    const [qx, qy] = [Math.round(x * 2), Math.round(y * 2)]
    const step = [qx - px, qy - py]
    ;[px, py] = [qx, qy]
    return step
  })
}

const convex = (ring: Ring) =>
  ring.every(([bx, by], i) => {
    const [[ax, ay], [cx, cy]] = [ring.at(i - 1)!, ring[(i + 1) % ring.length]!]
    return (bx - ax) * (cy - by) - (by - ay) * (cx - bx) >= 0
  })

/** Segitiga untuk bidang cekung atau berlubang. Bidang cembung dibagi sendiri oleh situs. */
function trianglesOf(rings: Ring[]) {
  if (rings.length === 1 && convex(rings[0]!)) return
  const holes = rings.slice(0, -1).map((_, i) => rings.slice(0, i + 1).flat().length)
  return earcut(rings.flat(2), holes)
}

const points = (corners: Corner[]) => corners.map(({ at }) => at)
const same = (values: number[]) => values.every((value, i) => value === i)

/**
 * Muka depan satu kepingan, dan nomor sisi penampang yang sejajar dengan tiap sisinya. Sisi yang
 * tepi logonya jatuh di kepingan sebelah bertumpu pada satu sudut penampang: jumlah sudut + nomor
 * sudutnya.
 */
function topOf(rings: Fragment[]) {
  if (rings.some(({ top }) => top.length < 3)) return
  const sides = rings.map(({ outline, top }) => {
    const found = top.map(({ side }) => outline.findIndex((corner) => corner.side === side))
    let last = found.findLast((at) => at >= 0) ?? 0
    return found.map((at) => {
      if (at < 0) return outline.length + ((last + 1) % outline.length)
      return (last = at)
    })
  })
  const r = rings.map(({ top }) => pack(points(top)))
  // Muka depan yang sebangun dengan penampangnya memakai segitiga yang sama.
  const alike = rings.every(({ outline, top }, i) => {
    return outline.length === top.length && same(sides[i]!)
  })
  if (alike) return { r }
  const t = trianglesOf(rings.map(({ top }) => points(top)))
  return { r, s: sides, ...(t ? { t } : {}) }
}

/** Satu kepingan dalam bentuk ringkas. Artinya dijelaskan di mesh/pieces.ts. */
function shard(style: number, rings: Fragment[], whole: Corner[], bevel: number) {
  const [{ outline }] = rings as [Fragment]
  if (area(points(outline)) < 4) return []
  if (outline.length > 31 && outline.some(({ inner }) => inner))
    throw new Error('Kepingan terlalu rinci')
  const i = outline.reduce((bits, { inner }, k) => (inner ? bits | (1 << k) : bits), 0)
  const t = trianglesOf(rings.map((ring) => points(ring.outline)))
  // Titik pecahan yang jatuh di tepi miring logo ikut turun, supaya tepinya mulus saat utuh.
  const d = outline.map(({ at, inner }, k) => {
    if (!inner || !outline.at(k - 1)!.inner) return 0
    const near = whole.map((from, n) =>
      from.inner ? Infinity : distance(at, from.at, whole[(n + 1) % whole.length]!.at),
    )
    return Math.round(Math.max(0, bevel - Math.min(...near)) * 2)
  })
  // Kepingan yang tidak menyentuh tepi miring muka depannya sama dengan penampangnya.
  const plain = outline.every(({ inner }) => inner) && !d.some(Boolean)
  const u = plain ? undefined : (topOf(rings) ?? 0)
  return [
    {
      g: style,
      i,
      r: rings.map((ring) => pack(points(ring.outline))),
      ...(t ? { t } : {}),
      ...(u === undefined ? {} : { u }),
      ...(d.some(Boolean) ? { d } : {}),
    },
  ]
}

const styles: unknown[] = []
const keys: string[] = []
function styleOf({ z, d, b, m, body, c }: Style) {
  const rest = { z, d, b, m, body }
  const paint =
    typeof c === 'string'
      ? color(c)
      : [...c.from.map(Math.round), color(c.colors[0]), ...c.to.map(Math.round), color(c.colors[1])]
  const key = JSON.stringify({ ...rest, c: paint })
  if (!keys.includes(key)) {
    keys.push(key)
    styles.push({ ...rest, c: paint })
  }
  return keys.indexOf(key)
}

const shatter = (parts: Part[]) =>
  parts.flatMap(({ style, rings }) => {
    const [first] = rings as [Fragment]
    // Bidang berlubang, misalnya huruf, tidak dipecah.
    const pieces = rings.length > 1 ? [rings] : fracture(first, style.size, next).map((p) => [p])
    return pieces.flatMap((piece) => shard(styleOf(style), piece, first.outline, style.b))
  })
const logos = [
  { ...himatifSize, shards: shatter(himatif()) },
  { ...kabinetSize, shards: shatter(kabinet()) },
]

const target = 'src/features/landing/logo-stage/mesh/pieces.json'
const text = `${JSON.stringify({ colors, styles, logos })}\n`
if (/null|NaN/.test(text)) throw new Error('Kepingan rusak')
writeFileSync(target, text)
console.log(`${logos.map(({ shards }) => shards.length).join(' + ')} keping, ${text.length} byte`)
