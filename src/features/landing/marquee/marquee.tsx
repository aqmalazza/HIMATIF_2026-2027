import type { CSSProperties } from 'react'

/**
 * Teks raksasa selebar layar yang terus melaju, dan makin laju saat halaman digulir. Setelah itu
 * ditutup bilah mendatar. Geraknya di marquee-animation.ts. Tiga salinan cukup supaya sambungannya
 * tidak terlihat, dan hanya yang di tengah yang dibacakan pembaca layar.
 */
export function Marquee({ text }: { text: string }) {
  return (
    <div
      data-akhir-panggung
      data-header-ringkas
      className="relative flex h-[70svh] items-center overflow-hidden md:h-[88svh]"
    >
      <div
        data-berjalan
        className="teks-berjalan"
        style={{ '--huruf': text.length } as CSSProperties}
      >
        {[-1, 0, 1].map((place) => (
          <p key={place} aria-hidden={place !== 0} className="ulangan">
            <span data-tinta={place === 0 ? '' : undefined}>{text}</span>
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <path d="M10 0v20M0 10h20" stroke="currentColor" strokeWidth="0.6" />
            </svg>
          </p>
        ))}
      </div>
      <div data-bilah aria-hidden="true" className="bilah">
        {[0, 1, 2, 3, 4, 5].map((index) => (
          <span key={index} />
        ))}
      </div>
    </div>
  )
}
