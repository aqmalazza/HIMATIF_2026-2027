import type { Metadata, Viewport } from 'next'
import { Plus_Jakarta_Sans } from 'next/font/google'
import { headers } from 'next/headers'
import type { ReactNode } from 'react'
import { appUrl } from '@/server/app-url'
import { restartOnReload } from '@/components/motion/restart'
import { restoreTheme } from '@/components/theme/theme'
import { getSite } from '@/server/content'
import './globals.css'

// Huruf diunduh saat build lalu disajikan dari server sendiri, bukan dari Google (SEC-02).
const jakarta = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--font-jakarta' })

// Bilah alamat di HP mengikuti warna latar halaman. Tombol tema menggantinya saat tema berubah.
export const viewport: Viewport = { themeColor: '#070910' }

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSite()
  return {
    metadataBase: appUrl(),
    title: {
      default: `${site.shortName} | ${site.name}`,
      template: `%s | ${site.shortName}`,
    },
    description: site.description,
    // Judul, deskripsi, dan gambar bagikan diisi Next.js dari nilai di atas dan opengraph-image.png.
    openGraph: { type: 'website', locale: 'id_ID', siteName: site.shortName },
  }
}

export default async function RootLayout({ children }: { children: ReactNode }) {
  // Membuat semua halaman, termasuk 404, dirender per permintaan supaya mendapat nonce CSP (SEC-01).
  const nonce = (await headers()).get('x-nonce') ?? undefined

  return (
    <html
      lang="id"
      data-scroll-behavior="smooth"
      className={jakarta.variable}
      // Tema pilihan pengunjung dan posisi awal halaman dipasang skrip di bawah, sebelum React berjalan.
      suppressHydrationWarning
    >
      <head>
        <script nonce={nonce} suppressHydrationWarning>
          {`${restoreTheme};${restartOnReload}`}
        </script>
      </head>
      {/* Ekstensi peramban sering menambahkan atribut di <body>. Itu bukan galat situs. */}
      <body suppressHydrationWarning>{children}</body>
    </html>
  )
}
