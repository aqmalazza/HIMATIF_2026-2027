import type { Metadata } from 'next'
import { headers } from 'next/headers'
import type { ReactNode } from 'react'
import './globals.css'

export const metadata: Metadata = {
  title: '[CONTOH] Himpunan Mahasiswa',
}

export default async function RootLayout({ children }: { children: ReactNode }) {
  // Membuat semua halaman, termasuk 404, dirender per permintaan supaya mendapat nonce CSP (SEC-01).
  await headers()

  return (
    <html lang="id" data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  )
}
