'use client'

import { useEffect } from 'react'
import { warmGlitch } from './glitch'
import { matchBrowserBar, toggleTheme } from './theme'

const rays = [0, 45, 90, 135, 180, 225, 270, 315]

/** Matahari yang sinarnya dibongkar menjadi bulan, dan dipasang lagi saat kembali cerah. */
export function ThemeToggle() {
  useEffect(matchBrowserBar, [])

  return (
    <button
      type="button"
      data-hempas
      onClick={toggleTheme}
      onPointerEnter={warmGlitch}
      onFocus={warmGlitch}
      aria-label="Ganti tema cerah atau malam"
      className="tombol-tema flex h-11 w-9 shrink-0 items-center justify-center rounded-kartu sm:w-11"
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" className="w-6">
        <mask id="gigitan-bulan">
          <rect width="24" height="24" fill="#fff" />
          <circle className="gigitan" cx="12" cy="12" r="6.2" fill="#000" />
        </mask>
        <circle className="inti" cx="12" cy="12" r="7" mask="url(#gigitan-bulan)" />
        {rays.map((angle, index) => (
          <g key={angle} transform={`rotate(${angle} 12 12)`}>
            <rect
              className="sinar"
              style={{ transitionDelay: `${index * 25}ms` }}
              x="11.2"
              y="1.6"
              width="1.6"
              height="3.4"
            />
          </g>
        ))}
      </svg>
    </button>
  )
}
