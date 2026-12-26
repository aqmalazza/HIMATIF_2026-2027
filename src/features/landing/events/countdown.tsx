'use client'

import { countdownText } from '../format'
import { useNow } from './use-now'

type CountdownProps = { startAt: string; endAt: string; initialNow: number }

export function Countdown({ startAt, endAt, initialNow }: CountdownProps) {
  const now = useNow(initialNow, 1000)

  // aria-live="off": pembaca layar tidak membacakan setiap perubahan.
  return (
    <p role="timer" aria-live="off" className="hitung-mundur">
      {countdownText(now, startAt, endAt)}
    </p>
  )
}
