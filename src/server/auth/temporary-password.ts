import { randomGroups } from './random-text'

const DAYS = 7

/**
 * Kata sandi yang dibuatkan Admin, misalnya "k7mp-x4w3-qrdt-9hze". Wajib diganti saat pertama masuk,
 * dan tidak berlaku lagi jika tidak dipakai sampai batas waktunya (PRN-06).
 */
export const temporaryPassword = () => ({
  password: randomGroups(4, 4),
  mustChangePassword: true,
  temporaryUntil: new Date(Date.now() + DAYS * 24 * 60 * 60 * 1000),
})
