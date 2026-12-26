'use client'

import type { CSSProperties } from 'react'
import { twoDigits } from '../format'
import {
  dateOf,
  dayOf,
  isoOf,
  monthName,
  monthOf,
  shareOfDay,
  weekdayOf,
  weekdays,
  weekNumberOf,
} from './calendar'
import { useNow } from './use-now'

/** Tanggal hari ini, nomor minggunya, dan jam WIB yang terus berjalan. */
export function Today({ initialNow }: { initialNow: number }) {
  const now = useNow(initialNow, 1000)
  const day = dayOf(now)
  const share = shareOfDay(now)
  const seconds = Math.floor(share * 86_400 + 0.5)
  const clock = [seconds / 3600, (seconds / 60) % 60, seconds % 60].map((part) =>
    twoDigits(Math.floor(part)),
  )

  return (
    <div className="hari-ini">
      <time dateTime={isoOf(day)} className="hari-ini-angka">
        {twoDigits(dateOf(day))}
      </time>
      <div>
        <p className="hari-ini-nama">
          {weekdays[weekdayOf(day)]}
          <br />
          {monthName(monthOf(day))}
        </p>
        <p className="hari-ini-jam">
          Minggu ke-{weekNumberOf(day)}
          <br />
          {/* Detiknya terus berubah, jadi tidak dibacakan pembaca layar. */}
          <span aria-hidden="true">{clock.join('.')} WIB</span>
        </p>
      </div>
      <i aria-hidden="true" style={{ '--lewat': share.toFixed(4) } as CSSProperties} />
    </div>
  )
}
