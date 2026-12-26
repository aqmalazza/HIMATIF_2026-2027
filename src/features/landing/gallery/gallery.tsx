import Image from 'next/image'
import type { Gallery as GalleryData } from '@/server/content'

/**
 * Pameran foto. Foto pertama memenuhi layar, lalu mundur mengikuti gulir sampai keenam foto lain
 * tampil di sekelilingnya. Tanpa JavaScript dan pada gerakan minimal, langsung tampil susunan
 * akhirnya. Letak tiap foto diatur di gallery.css, geraknya di gallery-animation.ts.
 */
export function Gallery({ gallery: { sentences, photos } }: { gallery: GalleryData }) {
  return (
    <section
      id="galeri"
      data-galeri
      data-header-ringkas
      aria-labelledby="judul-galeri"
      className="galeri"
    >
      <h2 id="judul-galeri" className="sr-only">
        Galeri foto
      </h2>
      <div data-galeri-layar className="galeri-layar">
        <ul className="galeri-bidang">
          {photos.map(({ src, alt }, index) => (
            <li key={src} className="galeri-foto">
              {/* Foto mendatar dipotong di layar tegak, jadi lebarnya juga mengikuti tinggi layar. */}
              <Image
                src={src}
                alt={alt}
                fill
                sizes={index ? 'max(65vw, 60vh)' : 'max(100vw, 150vh)'}
                className="object-cover"
              />
            </li>
          ))}
        </ul>
        <div className="galeri-teks">
          {sentences.map((sentence) => (
            <p key={sentence} data-kalimat>
              {sentence}
            </p>
          ))}
        </div>
      </div>
    </section>
  )
}
