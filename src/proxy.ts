import { NextResponse, type NextRequest } from 'next/server'

/** Halaman login dan dashboard. Hanya di sini form dan cookie sesi dipakai (AMN-01, AMN-02). */
const PRIVATE = /^\/(asup|dashboard)(\/|$)/

export function proxy(request: NextRequest) {
  const nonce = Buffer.from(crypto.randomUUID()).toString('base64')
  const isDev = process.env.NODE_ENV === 'development'
  const { pathname, search } = request.nextUrl
  const isPrivate = PRIVATE.test(pathname)
  const csp = [
    "default-src 'none'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${isDev ? " 'unsafe-eval'" : ''}`,
    `style-src 'self' ${isDev ? "'unsafe-inline'" : `'nonce-${nonce}'`}`,
    "style-src-attr 'unsafe-inline'",
    "img-src 'self' data:",
    "font-src 'self'",
    "connect-src 'self'",
    "manifest-src 'self'",
    // Tanpa baris ini, 'strict-dynamic' mengizinkan worker dari alamat mana pun.
    "worker-src 'none'",
    "base-uri 'none'",
    `form-action ${isPrivate ? "'self'" : "'none'"}`,
    "frame-ancestors 'none'",
    ...(isDev ? [] : ['upgrade-insecure-requests']),
  ].join('; ')

  const headers = new Headers(request.headers)
  headers.set('x-nonce', nonce)
  headers.set('Content-Security-Policy', csp)
  // Dibaca saat sesi habis, supaya setelah masuk pengguna kembali ke halaman yang tadi dibuka.
  headers.set('x-path', pathname + search)

  const response = NextResponse.next({ request: { headers } })
  response.headers.set('Content-Security-Policy', csp)
  // AMN-14: tidak masuk mesin pencari. Larangan menyimpannya di tembolok sudah dipasang Next.js.
  if (isPrivate) response.headers.set('X-Robots-Tag', 'noindex, nofollow')
  return response
}

export const config = {
  // images/ sengaja tidak dikecualikan, supaya halaman 404 di alamat itu juga membawa CSP.
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}
