import { formatMoment } from '@/components/panel/time'

export type Access = { name: string; email: string; password: string; until: Date }

/** Pesan siap kirim untuk pemilik akunnya. */
export const accessMessage = ({ email, password, until }: Access, address: string, now: Date) =>
  [
    'Akun dashboard HIMATIF UNINUS Anda sudah siap.',
    '',
    `Alamat: ${address}`,
    `Email: ${email}`,
    `Kata sandi sementara: ${password}`,
    '',
    `Kata sandi ini berlaku sampai ${formatMoment(until, now)} WIB, dan wajib diganti saat pertama masuk. Jangan teruskan pesan ini ke orang lain.`,
  ].join('\n')
