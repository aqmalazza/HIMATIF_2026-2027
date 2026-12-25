import type { Metadata } from 'next'
import { Plus_Jakarta_Sans } from 'next/font/google'
import { headers } from 'next/headers'
import type { ReactNode } from 'react'
import { getSite } from '@/server/content'
import './globals.css'

// Huruf diunduh saat build lalu disajikan dari server sendiri, bukan dari Google (SEC-02).
const jakarta = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--font-jakarta' })

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSite()
  return {
    title: { default: site.name, template: `%s | ${site.shortName}` },
    description: site.description,
  }
}

export default async function RootLayout({ children }: { children: ReactNode }) {
  // Membuat semua halaman, termasuk 404, dirender per permintaan supaya mendapat nonce CSP (SEC-01).
  await headers()

  return (
    <html lang="id" data-scroll-behavior="smooth" className={jakarta.variable}>
      <body>{children}</body>
    </html>
  )
}
