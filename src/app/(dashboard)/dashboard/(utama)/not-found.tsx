import type { Metadata } from 'next'
import { ButtonLink } from '@/components/panel/button'
import { Notice } from '@/components/panel/notice'

export const metadata: Metadata = { title: 'Halaman tidak ditemukan' }

export default function NotFound() {
  return (
    <Notice
      title="Halaman ini tidak bisa dibuka"
      actions={
        <ButtonLink href="/dashboard" look="utama">
          Kembali ke Ringkasan
        </ButtonLink>
      }
    >
      Alamatnya salah, isinya sudah dihapus, atau peran Anda tidak punya hak untuk membukanya.
    </Notice>
  )
}
