import Image from 'next/image'

type ImageBoxProps = {
  src: string | null
  alt: string
  sizes: string
  /** Ukuran kotak, misalnya "aspect-video". Dipakai juga saat gambar kosong (LP-R6). */
  className: string
}

export function ImageBox({ src, alt, sizes, className }: ImageBoxProps) {
  return (
    <div className={`relative overflow-hidden bg-latar-lembut ${className}`}>
      {src && <Image src={src} alt={alt} fill sizes={sizes} className="object-cover" />}
    </div>
  )
}
