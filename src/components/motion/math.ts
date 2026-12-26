export const clamp = (value: number, low = 0, high = 1) => Math.min(high, Math.max(low, value))

/** Naik halus dari 0 ke 1 di antara `from` dan `to`. */
export function smooth(from: number, to: number, value: number) {
  const t = clamp((value - from) / (to - from))
  return t * t * (3 - 2 * t)
}

/** Bagian jarak ke tujuan yang ditempuh dalam `seconds`, sama halusnya di laju frame berapa pun. */
export const approach = (seconds: number, pace: number) => 1 - Math.exp(-seconds * pace)

/** Bilangan acak yang urutannya selalu sama, supaya bentuk pecahannya bisa diatur dan diuji. */
export function random(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
}
