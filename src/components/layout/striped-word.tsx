import type { CSSProperties } from 'react'

/** Banyaknya garis mendatar yang menyusun satu kata. */
const STRIPES = 18

/**
 * Kata raksasa yang tersusun dari garis-garis mendatar. Garisnya tersibak saat dilewati kursor.
 * Hanya hiasan: setiap garis adalah kata yang sama dan hanya sebagian tingginya yang terlihat.
 */
export function StripedWord({ text }: { text: string }) {
  return (
    <div
      aria-hidden="true"
      data-kata-garis
      className="kata-garis"
      style={{ '--huruf': text.length, '--banyak': STRIPES } as CSSProperties}
    >
      {Array.from({ length: STRIPES }, (_, index) => (
        <span key={index} style={{ '--ke': index } as CSSProperties}>
          {text}
        </span>
      ))}
    </div>
  )
}
