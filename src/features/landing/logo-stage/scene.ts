import type { Scene } from './gl/renderer'
import type { Layout } from './layout'
import { smooth } from '@/components/motion/math'

export type Motion = {
  /** Detik sejak panggung tampil. */
  time: number
  scroll: number
  spread: number
  blast: number
  charge: number
  /** Detik melayang selama klik ditahan. */
  drift: number
  /** Kemiringan mengikuti kursor, -1 sampai 1. */
  tiltX: number
  tiltY: number
}

/** Putaran pada sumbu tegak dan mendatar, untuk uniform mat3. */
function turn(ry: number, rx: number) {
  const [cy, sy, cx, sx] = [Math.cos(ry), Math.sin(ry), Math.cos(rx), Math.sin(rx)]
  return [cy, sx * sy, -cx * sy, 0, cx, sx, sy, -sx * cy, cx * cy]
}

/**
 * Seluruh panggung meredup di belakang teks Tentang supaya teksnya terbaca, lalu terang lagi saat
 * lewat di depan teks berjalan.
 */
export const brightness = ({ page, end }: { page: number; end: number }) =>
  1 - 0.5 * smooth(0.4, 0.95, page) * (1 - smooth(end - 0.8, end - 0.45, page))

/** Menerjemahkan keadaan gerak menjadi angka untuk kartu grafis. */
export function composeScene(layout: Layout, motion: Motion, ratio: number): Scene {
  const { width, height, homes, quiet } = layout
  const { time, scroll, tiltX, tiltY } = motion
  const page = scroll / height
  // Kedua logo diam di layar saat halaman digulir, lalu bergeser pelan ke tengah.
  const middle = height / 2 - (homes[0]![1] + homes[1]![1]) / 2
  const shift = middle * smooth(0.2, 1, page)
  return {
    uView: [width, height],
    uRatio: ratio,
    uFocal: Math.max(width, height) * 1.2,
    uHome: homes.flatMap(([x, y, scale]) => [x, y + shift, scale]),
    uTurn: [1, -1].flatMap((side) =>
      turn(
        side * 0.32 + 0.4 * Math.sin(time * 0.32 + side) + tiltX * 0.3,
        0.2 + 0.1 * Math.sin(time * 0.26 + side) - tiltY * 0.2,
      ),
    ),
    uQuiet: [quiet[0]!, quiet[1]! - scroll, quiet[2]!, quiet[3]!],
    uPassing: smooth(0.02, 0.14, page),
    uSpread: motion.spread,
    uBlast: motion.blast,
    uCharge: motion.charge,
    uDrift: motion.drift,
    uTime: time,
    uInk: [0, 0, 0, 0],
  }
}
