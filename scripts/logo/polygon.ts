export type Point = [number, number]
export type Ring = Point[]

/** Membuang titik yang hampir segaris (Douglas-Peucker). */
export function simplify(points: Ring, tolerance: number): Ring {
  if (points.length < 3) return points
  const [first, last] = [points[0]!, points.at(-1)!]
  const [dx, dy] = [last[0] - first[0], last[1] - first[1]]
  const length = Math.hypot(dx, dy)
  let [index, max] = [0, 0]
  points.forEach(([px, py], i) => {
    const distance = length
      ? Math.abs(dy * (px - first[0]) - dx * (py - first[1])) / length
      : Math.hypot(px - first[0], py - first[1])
    if (distance > max) [index, max] = [i, distance]
  })
  if (max <= tolerance) return [first, last]
  return [
    ...simplify(points.slice(0, index + 1), tolerance).slice(0, -1),
    ...simplify(points.slice(index), tolerance),
  ]
}

export const contains = (r: Ring, [x, y]: Point) =>
  r.reduce((inside, [ax, ay], i) => {
    const [bx, by] = r[(i + 1) % r.length]!
    return ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax ? !inside : inside
  }, false)

export const area = (r: Ring) =>
  r.reduce((sum, [x, y], i) => {
    const [nx, ny] = r[(i + 1) % r.length]!
    return sum + (x * ny - nx * y) / 2
  }, 0)

/** Jarak titik ke ruas garis. */
export function distance([x, y]: Point, [ax, ay]: Point, [bx, by]: Point) {
  const [dx, dy] = [bx - ax, by - ay]
  const t = Math.min(1, Math.max(0, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)))
  return Math.hypot(x - ax - dx * t, y - ay - dy * t)
}

/** Merapikan cincin: titik berlebih dibuang, dan arahnya diseragamkan (lubang berlawanan arah). */
export function tidy(ring: Ring, hole: boolean, tolerance: number): Ring {
  const points = simplify(ring, tolerance)
    .map(([x, y]): Point => [Math.round(x * 2) / 2, Math.round(y * 2) / 2])
    .filter(([x, y], i, all) => {
      const [px, py] = all[(i + all.length - 1) % all.length]!
      return Math.hypot(x - px, y - py) > 0.6
    })
  return area(points) > 0 === hole ? points.reverse() : points
}

/** Mengubah garis menjadi pita selebar `width`. */
export function ribbon(line: Ring, width: number, closed: boolean): Ring[] {
  const p = line.filter(([x, y], i) => {
    const [px, py] = line[i - 1] ?? (closed ? line.at(-1)! : [Infinity, 0])
    return Math.hypot(x - px, y - py) > 0.01
  })
  const normal = (i: number): Point | undefined => {
    if (!closed && (i < 0 || i >= p.length - 1)) return
    const [a, b] = [p[(i + p.length) % p.length]!, p[(i + 1) % p.length]!]
    const length = Math.hypot(b[0] - a[0], b[1] - a[1])
    return [(b[1] - a[1]) / length, (a[0] - b[0]) / length]
  }
  const side = (sign: number) =>
    p.map(([x, y], i): Point => {
      const next = normal(i) ?? normal(i - 1)!
      const before = normal(i - 1) ?? next
      const miter = ((sign * width) / 2) * (1 / (1 + before[0] * next[0] + before[1] * next[1]))
      return [x + (before[0] + next[0]) * miter, y + (before[1] + next[1]) * miter]
    })
  const [left, right] = [side(1), side(-1)]
  if (!closed) return [[...left, ...right.reverse()]]
  return Math.abs(area(left)) > Math.abs(area(right)) ? [left, right] : [right, left]
}

export const arc = (
  cx: number,
  cy: number,
  radius: number,
  from: number,
  to: number,
  steps: number,
) =>
  Array.from({ length: steps + 1 }, (_, i): Point => {
    const angle = from + ((to - from) * i) / steps
    return [cx + radius * Math.cos(angle), cy + radius * Math.sin(angle)]
  })

/** Titik di `share` bagian (0 sampai 1) dari panjang garis. */
function along(line: Ring, share: number): Point {
  const lengths = line.slice(1).map(([x, y], i) => Math.hypot(x - line[i]![0], y - line[i]![1]))
  let rest = share * lengths.reduce((sum, length) => sum + length, 0)
  const i = lengths.findIndex((length) => (rest -= length) <= 0)
  const [[ax, ay], [bx, by]] = [line.at(i)!, line.at(i + 1)!]
  const back = -rest / lengths[i]!
  return [bx + (ax - bx) * back, by + (ay - by) * back]
}

/** `count` titik berjarak sama di garis tengah bidang yang memanjang, dari ujung ke ujung. */
export function spine(ring: Ring, count: number): Ring {
  let [from, to, longest] = [0, 0, 0]
  ring.forEach(([ax, ay], i) =>
    ring.forEach(([bx, by], k) => {
      const length = Math.hypot(ax - bx, ay - by)
      if (k > i && length > longest) [from, to, longest] = [i, k, length]
    }),
  )
  const one = ring.slice(from, to + 1)
  const two = [...ring.slice(to), ...ring.slice(0, from + 1)].toReversed()
  return Array.from({ length: count }, (_, i): Point => {
    const share = (i + 0.5) / count
    const [[ax, ay], [bx, by]] = [along(one, share), along(two, share)]
    return [(ax + bx) / 2, (ay + by) / 2]
  })
}
