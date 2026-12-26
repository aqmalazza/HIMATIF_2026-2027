import { describe, expect, it } from 'vitest'
import { addressFrom, describeDevice, networkOf } from '@/server/request/origin'

describe('alamat pengirim', () => {
  it('memakai alamat terakhir, karena yang di depannya bisa dikarang pengirim', () => {
    expect(addressFrom('10.0.0.1, 203.0.113.7')).toBe('203.0.113.7')
    expect(addressFrom('::ffff:127.0.0.1')).toBe('127.0.0.1')
  })

  it.each([null, undefined, '', 'bukan alamat', '999.1.1.1'])('mengabaikan %s', (value) => {
    expect(addressFrom(value)).toBeNull()
  })
})

describe('jaringan asal', () => {
  it('menyamakan alamat IPv6 dari satu rumah', () => {
    const network = '2001:db8:1:2::/64'
    expect(networkOf('2001:db8:1:2:aaaa:bbbb:cccc:dddd')).toBe(network)
    expect(networkOf('2001:0db8:0001:0002::5')).toBe(network)
    expect(networkOf('2001:db8:1:3::5')).not.toBe(network)
    expect(networkOf('::1')).toBe('0:0:0:0::/64')
  })

  it('memakai alamat IPv4 apa adanya', () => {
    expect(networkOf('203.0.113.7')).toBe('203.0.113.7')
    expect(networkOf(null)).toBe('tidak diketahui')
  })
})

it.each([
  ['Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/143.0 Safari/537.36', 'Chrome di Windows'],
  ['Mozilla/5.0 (Windows NT 10.0) Chrome/143.0 Safari/537.36 Edg/143.0', 'Edge di Windows'],
  ['Mozilla/5.0 (Linux; Android 16) Chrome/143.0 Mobile Safari/537.36', 'Chrome di Android'],
  ['Mozilla/5.0 (iPhone; CPU iPhone OS 26_0 like Mac OS X) Safari/604.1', 'Safari di iPhone'],
  ['curl/8.0', 'Peramban lain'],
  [null, null],
])('mengenali perangkat dari %s', (userAgent, device) => {
  expect(describeDevice(userAgent)).toBe(device)
})
