/** Satu penilaian dilakukan tiap sekian frame. */
const WINDOW = 16

/**
 * Menjaga animasi tetap lancar. Di perangkat lambat, ketajaman gambar diturunkan dulu. Jika masih
 * berat, gambarnya dibuat setengah laju supaya halaman tetap ringan disentuh dan digulir. Jika
 * lambatnya hanya sebentar, ketajamannya dikembalikan.
 */
export function createQuality(onChange: () => void) {
  let [slow, frames, calm, retries, skip] = [0, 0, 0, 2, false]
  const quality = {
    /** Pengali ketajaman gambar. */
    scale: 1,
    halfRate: false,
    /** Benar jika frame ini dilewati. */
    skips: () => quality.halfRate && (skip = !skip),
    record(milliseconds: number) {
      if (quality.halfRate) return
      if (milliseconds > 24) slow++
      if (++frames < WINDOW) return
      calm = slow ? 0 : calm + 1
      if (slow > WINDOW / 2 - 1) {
        if (quality.scale < 0.6) quality.halfRate = true
        else quality.scale *= 0.75
        onChange()
      } else if (calm > 10 && quality.scale < 1 && retries) {
        quality.scale = Math.min(1, quality.scale / 0.75)
        ;[calm, retries] = [0, retries - 1]
        onChange()
      }
      ;[slow, frames] = [0, 0]
    },
  }
  return quality
}
