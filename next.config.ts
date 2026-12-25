import type { NextConfig } from 'next'

const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
  },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
  { key: 'Cross-Origin-Resource-Policy', value: 'same-origin' },
]

const config: NextConfig = {
  output: 'standalone',
  poweredByHeader: false,
  // AGENTS.md milik pemilik produk, jadi tidak boleh diubah otomatis oleh `next dev`.
  // Pengingat celah keamanan tetap ada lewat npm audit di GitHub Actions.
  agentRules: false,
  experimental: { agentUpgrade: false },
  // Pustaka gambar milik sharp 0.35 tertinggal dari hasil build (vercel/next.js#97973).
  // Tanpa baris ini, gambar asli dikirim ke pengunjung tanpa diperkecil.
  outputFileTracingIncludes: { '/*': ['./node_modules/@img/**/*'] },
  images: {
    localPatterns: [{ pathname: '/images/**', search: '' }],
    remotePatterns: [],
  },
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }]
  },
}

export default config
