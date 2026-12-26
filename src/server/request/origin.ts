import { isIP } from 'node:net'

export type Origin = { ip: string | null; device: string | null }

/** Alamat pengunjung dari Nginx. Diambil yang terakhir, karena yang di depannya bisa dikarang. */
export function addressFrom(forwarded: string | null | undefined) {
  const address =
    forwarded
      ?.split(',')
      .at(-1)
      ?.trim()
      .replace(/^::ffff:/i, '') ?? ''
  return isIP(address) ? address : null
}

/**
 * Jaringan asal sebuah alamat, untuk menghitung salah masuk (MSK-06). Satu rumah atau HP biasanya
 * mendapat jutaan alamat IPv6 dengan 64 bit pertama yang sama, jadi hanya bagian itu yang dihitung.
 */
export function networkOf(address: string | null) {
  if (!address || isIP(address) !== 6) return address ?? 'tidak diketahui'
  const [head = '', tail] = address.split('::')
  const start = head.split(':').filter(Boolean)
  const end = tail?.split(':').filter(Boolean) ?? []
  const missing = tail === undefined ? 0 : 8 - start.length - end.length
  const groups = [...start, ...Array<string>(Math.max(missing, 0)).fill('0'), ...end]
  return `${groups
    .slice(0, 4)
    .map((group) => Number.parseInt(group, 16).toString(16))
    .join(':')}::/64`
}

const browsers: [RegExp, string][] = [
  [/Edg/, 'Edge'],
  [/OPR/, 'Opera'],
  [/SamsungBrowser/, 'Samsung Internet'],
  [/Firefox|FxiOS/, 'Firefox'],
  [/Chrome|CriOS/, 'Chrome'],
  [/Safari/, 'Safari'],
]
const systems: [RegExp, string][] = [
  [/iPhone/, 'iPhone'],
  [/iPad/, 'iPad'],
  [/Android/, 'Android'],
  [/Windows/, 'Windows'],
  [/Mac OS X/, 'Mac'],
  [/CrOS/, 'ChromeOS'],
  [/Linux/, 'Linux'],
]

/** Nama perangkat yang bisa dibaca orang, misalnya "Chrome di Windows". */
export function describeDevice(userAgent: string | null | undefined) {
  if (!userAgent) return null
  const find = (list: [RegExp, string][]) => list.find(([pattern]) => pattern.test(userAgent))?.[1]
  const browser = find(browsers) ?? 'Peramban lain'
  const system = find(systems)
  return system ? `${browser} di ${system}` : browser
}
