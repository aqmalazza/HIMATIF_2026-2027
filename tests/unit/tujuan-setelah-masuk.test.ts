import { describe, expect, it } from 'vitest'
import { can } from '@/server/auth/permissions'
import { returnPath } from '@/server/auth/return-path'

describe('halaman tujuan setelah masuk', () => {
  it.each(['/dashboard', '/dashboard/akun', '/dashboard/berita?halaman=2'])(
    'menerima %s',
    (path) => {
      expect(returnPath(path)).toBe(path)
    },
  )

  it.each([
    ...['https://jahat.example', '//jahat.example/dashboard', '/\\jahat.example/dashboard'],
    ...['https://jahat.example/dashboard', '/dashboard/../asup', '/dashboards', '/', 'dashboard'],
    ...['javascript:alert(1)', '/dashboard@jahat.example', '', null, undefined],
  ])('membuang %s', (path) => {
    expect(returnPath(path)).toMatch(/^\/dashboard$/)
  })
})

describe('AMN-10 pemeriksaan hak', () => {
  const holder = { role: { isAdmin: false }, permissions: new Set(['posts.view']) }

  it('peran biasa hanya punya hak yang dicentang', () => {
    expect(can(holder, 'signed-in')).toBe(true)
    expect(can(holder, 'posts.view')).toBe(true)
    expect(can(holder, 'posts.write')).toBe(false)
    expect(can(holder, 'admin')).toBe(false)
  })

  it('hak bernama admin yang diselipkan ke database tidak membuatnya Admin', () => {
    expect(can({ ...holder, permissions: new Set(['admin']) }, 'admin')).toBe(false)
  })

  it('Admin punya semuanya', () => {
    const admin = { role: { isAdmin: true }, permissions: new Set<string>() }
    expect(can(admin, 'admin') && can(admin, 'members.export')).toBe(true)
  })
})
