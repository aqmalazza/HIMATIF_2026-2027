import type { Metadata } from 'next'
import { ButtonLink } from '@/components/ui/button-link'
import { Layers } from '@/components/ui/layers'

export const metadata: Metadata = { title: 'Halaman tidak ditemukan' }

export default function NotFound() {
  return (
    <main className="di-atas-navy flex min-h-dvh items-center bg-navy text-white">
      <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-16">
        <Layers className="w-24" />
        <h1 className="text-3xl font-extrabold md:text-5xl">Halaman tidak ditemukan</h1>
        <p className="text-lg">Alamat yang kamu buka tidak ada di situs ini.</p>
        <ButtonLink href="/" variant="terang">
          Kembali ke beranda
        </ButtonLink>
      </div>
    </main>
  )
}
