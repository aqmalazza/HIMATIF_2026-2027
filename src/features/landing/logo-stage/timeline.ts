import { OPENING, SCROLL } from './config'
import { clamp, smooth } from '@/components/motion/math'

type Moment = {
  /** Detik sejak panggung mulai tampil. */
  seconds: number
  /** Posisi gulir dan letak teks berjalan, dalam tinggi layar. */
  page: number
  end: number
}

/** 1 begitu panggung mendekati teks berjalan, tempat kedua logo terpasang lagi. */
export const ending = ({ page, end }: Moment) =>
  smooth(end - SCROLL.rebuildStart, end - SCROLL.rebuildEnd, page)

/** Seberapa jauh logo seharusnya terbongkar: 0 = utuh, 1 = terpencar penuh. */
export function spreadTarget(moment: Moment) {
  const opening = 1 - clamp((moment.seconds - OPENING.float) / OPENING.assemble)
  const scrolled = smooth(SCROLL.start, SCROLL.end, moment.page) * (1 - ending(moment))
  return Math.max(opening, scrolled)
}
