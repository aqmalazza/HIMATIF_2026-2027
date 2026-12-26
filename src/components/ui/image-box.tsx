import Image from 'next/image'
import { Cover } from './cover'

type ImageBoxProps = {
  src: string | null
  alt: string
  sizes: string
  /** Ukuran kotak, misalnya "aspect-video". Dipakai juga saat gambar kosong (LP-R6). */
  className: string
  /** Judul dan nomor urut isinya, untuk sampul abstrak selama fotonya belum ada. */
  title: string
  order: number
}

export function ImageBox({ src, alt, sizes, className, title, order }: ImageBoxProps) {
  return (
    <div className={`relative overflow-hidden rounded-kartu bg-panel ${className}`}>
      {src ? (
        <Image src={src} alt={alt} fill sizes={sizes} className="object-cover" />
      ) : (
        <Cover title={title} order={order} />
      )}
    </div>
  )
}
