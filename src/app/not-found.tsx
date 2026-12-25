import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = { title: 'Halaman tidak ditemukan' }

export default function NotFound() {
  return (
    <main className="mx-auto max-w-6xl space-y-4 px-4 py-24">
      <h1 className="text-3xl font-bold">Halaman tidak ditemukan</h1>
      <p>Alamat yang kamu buka tidak ada di situs ini.</p>
      <Link href="/" className="underline">
        Kembali ke beranda
      </Link>
    </main>
  )
}
