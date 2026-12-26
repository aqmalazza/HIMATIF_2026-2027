import type { Shard } from './pieces'

export type Vec3 = readonly [number, number, number]

/** Bidang cembung beserta arah permukaan di tiap titiknya. `core` = bekas pecahan. */
export type Face = { points: Vec3[]; normals: Vec3[]; core: boolean }

export type Solid = {
  front: Vec3[]
  frontTriangles: number[]
  frontNormal: Vec3
  back: Vec3[]
  backTriangles: number[]
  /** Tepi miring dan dinding. */
  sides: Face[]
  /** Garis tepi logo, tanpa bekas pecahan. Tiap garis berupa dua titik. */
  outline: Vec3[]
  /** Garis tepi muka depannya saja. */
  contour: Vec3[]
}

type Normal = readonly [number, number]

/** Rata-rata arah dua sisi di sudut tumpul, supaya lengkungan tampak halus. */
function blend([ax, ay]: Normal, [bx, by]: Normal): Normal | undefined {
  if (ax * bx + ay * by < 0.8) return
  const length = Math.hypot(ax + bx, ay + by)
  return [(ax + bx) / length, (ay + by) / length]
}

/** Arah permukaan bidang, selalu menghadap ke depan. */
function facingOf(points: Vec3[]): Vec3 {
  let [nx, ny, nz] = [0, 0, 0]
  points.forEach(([ax, ay, az], i) => {
    const [bx, by, bz] = points[(i + 1) % points.length]!
    nx += (ay - by) * (az + bz)
    ny += (az - bz) * (ax + bx)
    nz += (ax - bx) * (ay + by)
  })
  const length = (Math.hypot(nx, ny, nz) || 1) * (nz < 0 ? -1 : 1)
  return [nx / length, ny / length, nz / length]
}

/** Menebalkan satu kepingan: tepi logonya miring, bekas pecahannya tegak. */
export function extrude({ style: { z, d, b }, section, top, isInner, drop }: Shard): Solid {
  const [sides, outline, contour, middles]: [Face[], Vec3[], Vec3[], Vec3[]] = [[], [], [], []]

  section.rings.forEach((ring, r) => {
    const count = ring.length
    const next = (i: number) => (i + 1) % count
    const inner = ring.map((_, i) => r === 0 && isInner(i))
    const normals = ring.map(([ax, ay], i): Normal => {
      const [bx, by] = ring[next(i)]!
      const length = Math.hypot(bx - ax, by - ay) || 1
      return [(by - ay) / length, (ax - bx) / length]
    })
    // Tepi bawah lereng. Titik di antara dua garis pecah berada di permukaan logo itu sendiri.
    const middle = ring.map(([x, y], i): Vec3 => {
      const free = inner[i] && inner.at(i - 1)
      return [x, y, free ? z - drop(i) : z - b]
    })
    middles.push(...middle)
    const cap = (top?.rings[r] ?? []).map(([x, y]): Vec3 => [x, y, z])
    const sideOf = cap.map((_, k) => top!.sideOf(r, k))
    const after = (k: number) => cap[(k + 1) % cap.length]!

    /** Titik-titik muka depan yang sejajar dengan sisi ke-i. */
    const above = (i: number): Vec3[] => {
      const first = sideOf.findIndex((side, k) => side === i && sideOf.at(k - 1) !== i)
      if (first >= 0) {
        const chain = [cap[first]!]
        for (let k = first; sideOf[k % cap.length] === i && chain.length <= cap.length; k++)
          chain.push(after(k % cap.length))
        return chain
      }
      // Sisi ini habis di lereng, jadi menuju awal sisi berikutnya yang masih ada.
      for (let ahead = 1; ahead < count; ahead++) {
        const k = sideOf.indexOf((i + ahead) % count)
        if (k >= 0) return [cap[k]!]
      }
      return []
    }
    // Lereng yang tepi logonya jatuh di kepingan sebelah.
    sideOf.forEach((side, k) => {
      if (side < count) return
      const points = [cap[k]!, after(k), middle[side - count]!]
      const facing = facingOf(points)
      sides.push({ points, normals: [facing, facing, facing], core: false })
    })

    ring.forEach((_, i) => {
      const [from, to, normal] = [middle[i]!, middle[next(i)]!, normals[i]!]
      const core = inner[i]!
      const bend = (other: number) =>
        core || inner.at(other) ? normal : (blend(normals.at(other)!, normal) ?? normal)
      const [start, end] = [bend(i - 1), bend(next(i))]

      const chain = above(i)
      if (chain.length) {
        const points = [...chain, to, from]
        // Sisi pecahan yang tidak sampai ke muka depan adalah bagian dari lereng di sebelahnya.
        const slope = core && chain.length === 1
        // Tepi miringnya dibuat tampak membulat: arah atasnya ke depan, arah bawahnya ke samping.
        const lean = ([nx, ny]: Normal, high: boolean): Vec3 => {
          if (core) return [nx, ny, 0]
          return high ? [0, 0, 1] : [nx * 0.94, ny * 0.94, 0.342]
        }
        const facing = slope ? facingOf(points) : undefined
        sides.push({
          points,
          normals: points.map((_, k) => {
            const late = k === chain.length || (k > 0 && k === chain.length - 1)
            return facing ?? lean(late ? end : start, k < chain.length)
          }),
          core: core && !slope,
        })
      }
      const [low, lowEnd]: [Vec3, Vec3] = [
        [from[0], from[1], z - d],
        [to[0], to[1], z - d],
      ]
      sides.push({
        points: [from, to, lowEnd, low],
        normals: [start, end, end, start].map((n): Vec3 => [...n, 0]),
        core,
      })
      if (core) return
      contour.push(from, to)
      outline.push(from, to, low, lowEnd)
      if (!inner.at(i - 1) && !blend(normals.at(i - 1)!, normal)) outline.push(from, low)
    })
  })

  const back = section.rings.flat().map(([x, y]): Vec3 => [x, y, z - d])
  const shared = { sides, outline, contour, back, backTriangles: section.triangles }
  return top
    ? {
        ...shared,
        front: top.rings.flat().map(([x, y]): Vec3 => [x, y, z]),
        frontTriangles: top.triangles,
        frontNormal: [0, 0, 1],
      }
    : {
        ...shared,
        front: middles,
        frontTriangles: section.triangles,
        frontNormal: facingOf(middles),
      }
}
