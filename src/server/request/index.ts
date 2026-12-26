import { headers } from 'next/headers'
import { addressFrom, describeDevice, type Origin } from './origin'

/** Alamat dan perangkat pengirim permintaan yang sedang berjalan. */
export async function requestOrigin(): Promise<Origin> {
  const values = await headers()
  return {
    ip: addressFrom(values.get('x-forwarded-for')),
    device: describeDevice(values.get('user-agent')),
  }
}

/**
 * Halamannya sedang digambar ulang sebagai jawaban sebuah tindakan, bukan dibuka pengguna. Judul ini
 * bisa dikarang pengirimnya, jadi jangan dipakai untuk memutuskan hak.
 */
export const isActionAnswer = async () => (await headers()).has('next-action')
