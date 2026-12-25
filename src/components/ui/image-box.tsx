import Image from 'next/image'
import { Layers } from './layers'

type ImageBoxProps = {
  src: string | null
  alt: string
  sizes: string
  /** Ukuran kotak, misalnya "aspect-video". Dipakai juga saat gambar kosong (LP-R6). */
  className: string
}

export function ImageBox({ src, alt, sizes, className }: ImageBoxProps) {
  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden rounded-kartu bg-panel ${className}`}
    >
      {src ? (
        <Image src={src} alt={alt} fill sizes={sizes} className="object-cover" />
      ) : (
        <Layers className="h-1/4 max-h-20 opacity-35" />
      )}
    </div>
  )
}
