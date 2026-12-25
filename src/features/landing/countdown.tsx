'use client'

import { useEffect, useState } from 'react'
import { countdownText } from './format'

type CountdownProps = { startAt: string; endAt: string; initialNow: number }

export function Countdown({ startAt, endAt, initialNow }: CountdownProps) {
  const [now, setNow] = useState(initialNow)

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [])

  // aria-live="off": pembaca layar tidak membacakan setiap perubahan.
  return (
    <p role="timer" aria-live="off" className="text-4xl font-extrabold text-cyan md:text-6xl">
      {countdownText(now, startAt, endAt)}
    </p>
  )
}
