'use client'

import { useLinkStatus } from 'next/link'
import { classes } from './classes'
import css from './link-dot.module.css'

/** Titik di dalam tautan, yang berdenyut selama halamannya diambil dari server (TMP-08). */
export function LinkDot({ className }: { className?: string }) {
  const { pending } = useLinkStatus()
  return (
    <i
      aria-hidden="true"
      data-memuat={pending || undefined}
      className={classes(css.titik, className)}
    />
  )
}
