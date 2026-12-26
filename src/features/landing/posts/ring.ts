import { clamp, smooth } from '@/components/motion/math'

const FULL = Math.PI * 2
/** Kemiringan cincinnya, dalam derajat. */
const TILT = { x: -15, z: -13 }

const mix = (from: number, to: number, share: number) => from + (to - from) * share

/** Jari-jari cincin supaya kartunya berjajar dengan sedikit celah. */
export const radiusOf = (count: number, width: number) =>
  Math.max(width * 0.95, (count * width * 1.22) / FULL)

/**
 * Seberapa jauh satu kartu sudah pindah dari cincin (0) ke tempatnya di kisi (1). Kartunya
 * berangkat bergiliran.
 */
export const settled = (progress: number, index: number, count: number) => {
  const delay = (index / Math.max(1, count - 1)) * 0.22
  return smooth(0.3 + delay, 0.62 + delay, clamp(progress))
}

/** Sudut yang sama, tetapi paling dekat ke arah depan, supaya kartunya tidak berputar jauh. */
export const nearestTurn = (angle: number) => Math.round(angle / FULL) * FULL

type Pose = {
  /** Jarak dari tempat kartu di kisi ke tengah panggung, dalam piksel. */
  x: number
  y: number
  /** Sudut kartu di cincin, dalam radian. */
  angle: number
  radius: number
  /** Ukuran kartu di cincin dibanding di kisi. */
  size: number
  /** 0 di cincin, 1 di kisi. */
  open: number
}

/** Letak satu kartu di antara cincin 3D dan kisi, sebagai nilai `transform`. */
export function poseOf({ x, y, angle, radius, size, open }: Pose) {
  if (open >= 1) return 'none'
  const ring = 1 - open
  return [
    `translate3d(${(x * ring).toFixed(1)}px, ${(y * ring).toFixed(1)}px, 0)`,
    `rotateZ(${(TILT.z * ring).toFixed(2)}deg)`,
    `rotateX(${(TILT.x * ring).toFixed(2)}deg)`,
    `rotateY(${(angle * ring).toFixed(4)}rad)`,
    `translateZ(${(radius * ring).toFixed(1)}px)`,
    `scale(${mix(1, size, ring).toFixed(4)})`,
  ].join(' ')
}
