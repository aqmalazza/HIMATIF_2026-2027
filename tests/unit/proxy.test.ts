import { NextRequest } from 'next/server'
import { describe, expect, it } from 'vitest'
import { proxy } from '@/proxy'

const open = (path: string) => proxy(new NextRequest(new URL(path, 'http://localhost'))).headers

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
