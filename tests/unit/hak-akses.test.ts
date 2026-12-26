import { describe, expect, it } from 'vitest'
import { newRoleInput } from '@/features/roles/schema'
import { templates } from '@/features/roles/templates'
import { allPermissions, can, featureList, withView } from '@/server/auth/permissions'

const holder = (...permissions: string[]) => ({
  role: { isAdmin: false },
  permissions: new Set(permissions),
})

describe('hak akses', () => {
  it('PRN-01 Admin bisa semuanya tanpa satu pun hak tertulis', () => {
    const admin = { role: { isAdmin: true }, permissions: new Set<string>() }
    for (const access of ['signed-in', 'admin', ...allPermissions] as const) {
      expect(can(admin, access)).toBe(true)
    }
  })

  it('peran lain hanya bisa yang dicentang, dan tidak pernah yang khusus Admin', () => {
    expect(can(holder('posts.view'), 'posts.view')).toBe(true)
    expect(can(holder('posts.view'), 'posts.write')).toBe(false)
    expect(can(holder('posts.view'), 'programs.view')).toBe(false)
    expect(can(holder(), 'signed-in')).toBe(true)
    expect(can(holder(...allPermissions, 'admin'), 'admin')).toBe(false)
  })

  it('PRN-04 hak apa pun atas sebuah fitur selalu disertai hak melihatnya', () => {
    expect(withView(['posts.publish'])).toEqual(['posts.view', 'posts.publish'])
    expect(withView([])).toEqual([])
    // Urutannya tetap, dan yang tidak dikenal dibuang.
    expect(withView(['audit.view', 'tidak.ada', 'posts.write', 'posts.view'])).toEqual([
      'posts.view',
      'posts.write',
      'audit.view',
    ])
  })

  it('setiap fitur bisa dilihat, dan nama haknya tidak ada yang kembar', () => {
    for (const { permissions } of featureList) expect(permissions[0]?.label).toBe('Lihat')
    expect(new Set(allPermissions).size).toBe(allPermissions.length)
  })
})

describe('isian peran', () => {
  it('membaca setiap kotak centang menurut nama haknya', () => {
    const values = { name: ' Penulis ', 'posts.write': 'on', 'users.delete': 'on', lain: 'x' }
    expect(newRoleInput.parse(values)).toEqual({
      name: 'Penulis',
      description: '',
      permissions: ['posts.view', 'posts.write'],
    })
  })

  it('PRN-05 contohnya hanya memakai hak yang ada dan selalu bisa melihat', () => {
    for (const { name, permissions } of templates) {
      expect([...permissions].sort(), name).toEqual(withView(permissions).sort())
    }
    // Jejak audit memuat alamat dan perangkat orang lain.
    expect(templates.flatMap(({ permissions }) => permissions)).not.toContain('audit.view')
  })
})
