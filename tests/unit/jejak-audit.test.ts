import { expect, it } from 'vitest'
import { changedOnly, maskEmail, redact } from '@/server/audit/redact'

it('AUD-07 membuang rahasia dan menyamarkan kontak', () => {
  expect(
    redact({
      name: '[CONTOH] Anggota',
      email: 'anggota@contoh.test',
      nim: '1234567890',
      phone: '08120000000',
      password: 'rahasia',
      backupCodes: 'rahasia',
      accessToken: 'rahasia',
      mustChangePassword: true,
    }),
  ).toEqual({
    name: '[CONTOH] Anggota',
    email: 'a•••@contoh.test',
    nim: '•••7890',
    phone: '•••0000',
    mustChangePassword: true,
  })
})

it('kata sandi yang salah ketik di kolom email tidak ikut terbaca', () => {
  expect(maskEmail('kata sandi saya')).toBe('•••')
})

it('hanya mencatat kolom yang berubah', () => {
  const before = { title: 'Lama', tags: ['a'], status: 'draf' }
  const after = { title: 'Baru', tags: ['a'], status: 'draf' }
  expect(changedOnly(before, after)).toEqual({
    before: { title: 'Lama' },
    after: { title: 'Baru' },
  })
})
