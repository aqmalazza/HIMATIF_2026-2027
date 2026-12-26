import { clamp, smooth } from '@/components/motion/math'

/*
 * Bentuk pita berita. Satuannya piksel, dengan titik nol di tengah panggung: x ke kanan, y ke
 * bawah, z mendekati pengunjung. Pita berjalan dari kanan ke kiri di depan, berbelok di kiri, lalu
 * kembali ke kanan di belakang. Sudutnya 0 di kanan, seperempat putaran di depan.
 */
export type Point = readonly [x: number, y: number, z: number]

const HALF = Math.PI
const FULL = Math.PI * 2
/** Tempat pitanya lepas dari lingkaran dan lurus ke kanan atas, sedikit lewat tengah belakang. */
const LEAVE = Math.PI * 1.56
/** Sejauh apa pitanya berjalan sampai kartu terakhirnya hilang dari layar, dalam radian. */
const TRAVEL = 7

/** Bagian gulir panggung (0 sampai 1) untuk tiap babak. */
const SCENES = {
  open: [0.04, 0.17],
  travel: [0.04, 0.47],
  split: [0.06, 0.32],
  flight: { first: 0.27, gap: 0.085, length: 0.2 },
} as const

export const openness = (progress: number) => smooth(...SCENES.open, progress)
export const splitting = (progress: number) => smooth(...SCENES.split, progress)

/** Perjalanan pita saat terurai: pelan dulu, lalu makin cepat. */
export const travelled = (progress: number) => {
  const [from, to] = SCENES.travel
  return TRAVEL * clamp((progress - from) / (to - from)) ** 1.5
}

/** Bagian perjalanan satu kartu menuju kisi. Kartunya berangkat bergiliran, dan melambat di ujung. */
export function arrival(progress: number, index: number) {
  const { first, gap, length } = SCENES.flight
  const share = clamp((progress - first - index * gap) / length)
  return 1 - (1 - share) ** 2.6
}

/** Ukuran panggung: jari-jari cincin, dan kemiringannya. */
export type Shape = { radius: number; slope: number; rise: number }

/**
 * Satu titik di pita. `open` 0 berarti cincin tertutup, 1 berarti separuh belakangnya sudah terurai
 * ke kanan atas.
 */
export function pathAt(angle: number, open: number, { radius, slope, rise }: Shape): Point {
  const x = Math.cos(angle)
  const z = Math.sin(angle)
  const y = slope * x + 0.12 * z
  if (angle <= HALF || !open) return [x * radius, y * radius, z * radius]

  const bent = Math.min(angle, LEAVE)
  const straight = angle - bent
  const past = angle - HALF
  const away = [
    Math.cos(bent) - Math.sin(bent) * straight,
    -slope - 0.12 * past - rise * past ** 2,
    Math.sin(bent) + Math.cos(bent) * straight,
  ] as const
  const mix = (from: number, to: number) => (from + (to - from) * open) * radius
  return [mix(x, away[0]), mix(y, away[1]), mix(z, away[2])]
}

/** Tempat satu titik tampak di layar, dihitung dari tengah panggung. */
export const seenAt = ([x]: Point, z: number, eye: number) => (x * eye) / (eye - z)

/** Benar jika pita di antara dua titik ini menghadap ke pengunjung: berjalan ke kiri di layar. */
export const facesUs = (from: Point, to: Point, eye: number) =>
  seenAt(to, to[2], eye) < seenAt(from, from[2], eye)

/** Bergeser ke putaran pertama. Hanya dipakai selama cincinnya tertutup. */
export const wrapped = (angle: number) => angle - Math.floor(angle / FULL) * FULL

const unit = ([x, y, z]: Point): Point => {
  const length = Math.hypot(x, y, z) || 1
  return [x / length, y / length, z / length]
}

/** Arah tegak satu gambar: siku terhadap garis dari titik pertama ke titik terakhirnya. */
export function uprightOf(points: Point[], up: Point = [0, -1, 0]): Point {
  const [first, last] = [points[0]!, points.at(-1)!]
  const a = unit([last[0] - first[0], last[1] - first[1], last[2] - first[2]])
  const dot = up[0] * a[0] + up[1] * a[1] + up[2] * a[2]
  return unit([up[0] - dot * a[0], up[1] - dot * a[1], up[2] - dot * a[2]])
}

type Slice = { width: number; height: number; eye: number; up: Point }

/**
 * Letak satu irisan gambar yang sisi kirinya di `left` dan sisi kanannya di `right`, sebagai nilai
 * `transform`. Semua irisan satu gambar memakai arah tegak yang sama, jadi sisinya selalu bertemu.
 */
export function sliceTransform(left: Point, right: Point, { width, height, eye, up }: Slice) {
  const across = [right[0] - left[0], right[1] - left[1], right[2] - left[2]] as const
  const values = [
    ...across.map((part) => part / width),
    0,
    ...up.map((part) => -part),
    0,
    // Irisannya datar, jadi sumbu ketiganya tidak berpengaruh.
    ...[0, 0, 1, 0],
    ...left.map((part, axis) => part + (up[axis]! * height) / 2),
    1,
  ]
  return `perspective(${eye}px) matrix3d(${values.map((value) => +value.toFixed(4)).join()})`
}

type Flight = {
  /** Tengah kartu di kisi, dan ukurannya. */
  x: number
  y: number
  width: number
  height: number
  /** Arah datangnya: -1 dari kiri atau atas, 1 dari kanan atau bawah. */
  side: number
  from: number
  /** Ukuran panggung. */
  stage: { width: number; height: number }
}

/**
 * Kartu yang sedang terbang ke kisi, melengkung seperti kain dan makin rata saat hampir tiba.
 * Mengembalikan titik-titiknya dari kiri ke kanan, dan arah tegaknya.
 */
export function flightAt(flight: Flight, arrived: number, slices: number) {
  const { x, y, width, height, side, from, stage } = flight
  const rest = 1 - arrived
  const [turn, roll] = [0.62 * rest * (side || 0.5), 0.2 * rest * (side || -0.6)]
  const points = Array.from({ length: slices + 1 }, (_, index): Point => {
    const share = index / slices - 0.5
    const bow = (0.25 - share * share) * 4
    return [
      x + side * stage.width * 0.34 * rest + share * width * Math.cos(turn),
      y +
        from * stage.height * 0.95 * rest +
        share * width * roll -
        from * bow * height * 0.16 * rest,
      share * width * Math.sin(turn) + bow * width * 0.22 * rest,
    ]
  })
  return { points, up: uprightOf(points, [0.3 * rest * side, -1, 0.5 * rest * from]) }
}
