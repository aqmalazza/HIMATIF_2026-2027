'use client'

import { Button, ButtonLink } from './button'
import { Notice } from './notice'

/** Halaman yang gagal dibuka, misalnya karena databasenya mati. Rinciannya hanya di log server. */
export const ErrorNotice = ({ retry }: { retry: () => void }) => (
  <main className="wadah">
    <Notice
      title="Halaman ini belum bisa dibuka"
      actions={
        <>
          <Button look="utama" onClick={retry}>
            Coba lagi
          </Button>
          <ButtonLink href="/">Halaman utama</ButtonLink>
        </>
      }
    >
      Ada gangguan di server, dan tidak ada data yang berubah. Coba lagi sebentar lagi. Jika tetap
      gagal, hubungi pengelola server.
    </Notice>
  </main>
)
