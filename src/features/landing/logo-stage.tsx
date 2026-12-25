import Image from 'next/image'
import type { CSSProperties } from 'react'

type LogoStageProps = { logos: (string | null)[] }

const corners = [
  [-1, -1],
  [1, -1],
  [1, 1],
  [-1, 1],
] as const

/**
 * Panggung logo di hero: logo himpunan di kiri, logo kabinet di kanan. Gerakan pembukanya ada di
 * `src/styles/hero.css`. Nama keduanya tertulis di halaman, jadi panggung ini hanya hiasan.
 */
export function LogoStage({ logos }: LogoStageProps) {
  const shown = logos.filter((logo) => logo !== null)
  if (shown.length === 0) return null

  return (
    <div aria-hidden="true" className="panggung">
      {shown.map((logo, index) => (
        <div
          key={logo}
          className="bingkai"
          // Jarak bingkai ke tengah panggung: -1 = di kiri, 1 = di kanan, 0 = hanya ada satu logo.
          style={{ '--sisi': shown.length === 1 ? 0 : index * 2 - 1 } as CSSProperties}
        >
          <svg viewBox="0 0 100 100" fill="none" className="bingkai-garis">
            <rect x="0.5" y="0.5" width="99" height="99" rx="2" />
            <rect x="0.5" y="0.5" width="99" height="99" rx="2" pathLength="1" />
          </svg>
          {corners.map(([x, y]) => (
            <span
              key={`${x} ${y}`}
              className="bingkai-sudut"
              style={{ '--x': x, '--y': y } as CSSProperties}
            />
          ))}
          <Image
            src={logo}
            alt=""
            width={320}
            height={320}
            loading="eager"
            className="bingkai-bayang"
          />
          <Image
            src={logo}
            alt=""
            width={320}
            height={320}
            loading="eager"
            className="bingkai-logo"
          />
        </div>
      ))}
    </div>
  )
}
