import Image from 'next/image'
import type { Person } from '@/server/content'
import { initials } from '../format'

/** Foto satu orang. Selama fotonya belum ada, tampil inisialnya di atas jalur sirkuit. */
export function Portrait({ name, photo, sizes }: Person & { sizes: string }) {
  return (
    <div className="potret">
      {photo ? (
        <Image src={photo} alt={`Foto ${name}`} fill sizes={sizes} className="object-cover" />
      ) : (
        <>
          <svg viewBox="0 0 80 100" aria-hidden="true" className="potret-jalur">
            <path d="M8 100V78l14-14V42M24 100V86l12-12V20M56 100V84L44 72V30M72 100V74L58 60V46" />
            <path d="M22 39a3 3 0 1 0 .01 0M36 17a3 3 0 1 0 .01 0M44 27a3 3 0 1 0 .01 0M58 43a3 3 0 1 0 .01 0" />
          </svg>
          <span aria-hidden="true" className="potret-inisial">
            {initials(name)}
          </span>
        </>
      )}
    </div>
  )
}
