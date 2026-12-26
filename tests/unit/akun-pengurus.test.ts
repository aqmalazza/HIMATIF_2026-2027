import { describe, expect, it } from 'vitest'
import { statusOf } from '@/features/accounts/status'
import { accessMessage } from '@/features/accounts/temporary-password/message'

describe('PRN-06 akun pengurus', () => {
  const ready = { active: true, ended: false, expired: false, mustChangePassword: false }

  it.each([
    [{}, 'Aktif'],
    [{ mustChangePassword: true }, 'Belum dipakai'],
    [{ mustChangePassword: true, expired: true }, 'Perlu sandi baru'],
    [{ mustChangePassword: true, expired: true, ended: true }, 'Berakhir'],
    [{ active: false, ended: true }, 'Nonaktif'],
  ])('%o berstatus %s', (change, label) => {
    expect(statusOf({ ...ready, ...change }).label).toBe(label)
  })

  it('pesannya memuat alamat, email, kata sandi, dan batas waktunya', () => {
    const access = {
      name: '[CONTOH] Rani',
      email: 'rani@contoh.test',
      password: 'abcd-efgh-jkmn-pqrs',
      until: new Date('2027-01-03T09:00:00+07:00'),
    }
    const now = new Date('2026-12-27T09:00:00+07:00')
    const message = accessMessage(access, 'https://contoh.test/asup', now)
    expect(message).toContain('Alamat: https://contoh.test/asup\nEmail: rani@contoh.test')
    expect(message).toContain('Kata sandi sementara: abcd-efgh-jkmn-pqrs')
    expect(message).toContain('sampai 3 Januari 2027 09.00 WIB')
  })
})
