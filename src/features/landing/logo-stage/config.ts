/*
 * Semua angka yang mengatur panggung logo: waktu, kedalaman, dan cahaya. Cukup ubah di sini
 * untuk menyetel animasinya. Kecepatannya mengikuti referensi trionn.com, dalam detik.
 * Tebal logo dan cara membelahnya diatur di scripts/logo, karena dikerjakan sebelum situs dibangun.
 */

/** Pembukaan: kepingan melayang dulu, lalu terpasang menjadi logo. */
export const OPENING = { float: 1.1, assemble: 1.4 }

/** Tahan klik di hero: mengumpulkan tenaga selama ini, lalu meledak. */
export const HOLD = { charge: 1.3 }

/**
 * Bagian layar yang sudah digulir (1 = satu layar penuh) saat logo mulai terbongkar dan saat
 * terbongkar penuh, lalu jaraknya ke teks berjalan saat mulai dan selesai terpasang lagi. Saat teks
 * itu masuk layar, pecahannya masih beterbangan di depan hurufnya.
 */
export const SCROLL = { start: 0.08, end: 1.1, rebuildStart: 0.68, rebuildEnd: -0.06 }

/**
 * Sejauh apa elemen logo pergi, dalam lebar logonya: paling dekat, dan tambahan acaknya. Saat klik
 * ditahan jaraknya dikali `blast`.
 */
export const REACH = { near: 0.1, far: 0.3, blast: 2.6 }

/** Kecepatan mengejar tujuan. Makin besar makin cepat: 4,5 berarti selesai sekitar 0,7 detik. */
export const PACE = { spread: 3.2, blast: 6.5, release: 4, pointer: 2 }

/** Paling banyak piksel kanvas. Di atas ini kartu grafis laptop biasa mulai tersendat. */
export const PIXELS = 2_600_000

export type Color = readonly [number, number, number]
export type StageTheme = Record<
  /** Cahaya dari atas dan dari bawah. */
  | 'uSky'
  | 'uGround'
  /** Lampu utama, dan lampu aksen yang berjalan pelan. */
  | 'uKey'
  | 'uGlow'
  /** Warna belahan, rangka garis logo, dan latar yang tembus di balik akrilik. */
  | 'uCore'
  | 'uLine'
  | 'uPaper',
  Color
>

export const themes: Record<'malam' | 'cerah', StageTheme> = {
  malam: {
    uSky: [0.62, 0.68, 0.92],
    uGround: [0.16, 0.18, 0.32],
    uKey: [0.95, 0.98, 1.1],
    uGlow: [0.1, 0.55, 1],
    uCore: [0.02, 0.26, 0.75],
    uLine: [0.45, 0.62, 0.95],
    uPaper: [0.01, 0.015, 0.05],
  },
  cerah: {
    uSky: [0.9, 0.94, 1.05],
    uGround: [0.42, 0.45, 0.58],
    uKey: [1, 1, 0.98],
    uGlow: [0.12, 0.3, 0.7],
    uCore: [0.03, 0.26, 0.7],
    uLine: [0.2, 0.26, 0.6],
    uPaper: [0.8, 0.84, 0.92],
  },
}
