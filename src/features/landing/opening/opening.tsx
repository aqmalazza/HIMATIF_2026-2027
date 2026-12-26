import Image from 'next/image'
import type { CSSProperties } from 'react'

type OpeningProps = {
  logo: string | null
  cabinetLogo: string | null
  /** Tiga kata yang menyala bergantian selama halaman disiapkan. */
  words: string[]
}

/**
 * Tirai satu layar penuh yang menutup halaman sampai animasinya siap, lalu terbuka dari bingkai di
 * tengah. Tanpa JavaScript dan pada gerakan minimal, tirainya tidak pernah tampil (opening.css).
 */
export function Opening({ logo, cabinetLogo, words }: OpeningProps) {
  return (
    <div data-pembuka className="pembuka">
      <div aria-hidden="true" className="pembuka-latar" />
      <div aria-hidden="true" className="pembuka-bingkai">
        {[0, 1, 2, 3].map((corner) => (
          <span key={corner} className="pembuka-sudut" />
        ))}
      </div>
      <div aria-hidden="true" className="pembuka-isi">
        <div className="pembuka-logo">
          {[logo, cabinetLogo].map(
            (src) => src && <Image key={src} src={src} alt="" width={96} height={96} />,
          )}
        </div>
        <p className="pembuka-kata">
          {words.map((word, index) => (
            <span key={word} style={{ '--giliran': index / words.length } as CSSProperties}>
              {word}
            </span>
          ))}
        </p>
        <p className="pembuka-angka" />
      </div>
      <button type="button" data-lewati className="pembuka-lewati">
        Lanjut tanpa animasi
      </button>
    </div>
  )
}
