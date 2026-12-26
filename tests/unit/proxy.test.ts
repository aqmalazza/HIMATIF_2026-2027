import { NextRequest } from 'next/server'
import { describe, expect, it } from 'vitest'
import { proxy } from '@/proxy'
import { SESSION_COOKIE } from '@/server/auth/cookie-name'

const signedIn = { cookie: `${SESSION_COOKIE}=apa.saja` }
const request = (path: string, headers = {}) =>
  proxy(new NextRequest(new URL(path, 'http://localhost'), { headers }))
const open = (path: string) => request(path, signedIn).headers

describe('aturan per alamat', () => {
  it.each(['/asup', '/dashboard', '/dashboard/akun'])('AMN-01 %s boleh mengirim form', (path) => {
    expect(open(path).get('content-security-policy')).toContain("form-action 'self'")
    expect(open(path).get('x-robots-tag')).toBe('noindex, nofollow')
  })

  it.each(['/', '/berita', '/asupan', '/dashboards', '/api/health'])(
    '%s tetap seketat landing page',
    (path) => {
      expect(open(path).get('content-security-policy')).toContain("form-action 'none'")
      expect(open(path).has('x-robots-tag')).toBe(false)
    },
  )

  it('aturan selain form sama persis di semua alamat', () => {
    const rules = (path: string) =>
      open(path)
        .get('content-security-policy')!
        .replaceAll(/'nonce-[^']+'/g, 'nonce')
        .replace(/form-action '\w+'/, '')
    expect(rules('/dashboard')).toBe(rules('/'))
  })
})

describe('AMN-10 tanpa sesi', () => {
  it.each([
    ['/dashboard', '/asup'],
    ['/dashboard/akun?tab=a&b=c', '/asup?ke=%2Fdashboard%2Fakun%3Ftab%3Da%26b%3Dc'],
  ])('%s dialihkan ke halaman login', (path, target) => {
    const location = request(path).headers.get('location')
    expect(location).toBe(`http://localhost${target}`)
  })

  it.each(['/', '/asup', '/dashboards'])('%s tetap terbuka', (path) => {
    expect(request(path).headers.has('location')).toBe(false)
  })

  it('tindakan tidak dialihkan, supaya formnya bisa memberi tahu bahwa sesinya habis', () => {
    expect(request('/dashboard/akun', { 'next-action': 'a' }).headers.has('location')).toBe(false)
  })
})
