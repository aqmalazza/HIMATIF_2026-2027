/** Lebar ubin acak yang diulang, dalam titik. Cukup besar supaya ulangannya tidak terlihat. */
const TILE = 256
/** Kepekatan paling tinggi satu titik, dari 255. */
const STRENGTH = 34

/** Ubin berisi titik terang dan gelap acak yang sebagian besar hampir tembus pandang. */
function createTile() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = TILE
  // Dibuat di prosesor. Membaca hasilnya kembali dari kartu grafis akan menahan halaman.
  const context = canvas.getContext('2d', { willReadFrequently: true })
  if (!context) return
  const image = context.createImageData(TILE, TILE)
  for (let i = 0; i < image.data.length; i += 4) {
    image.data.fill(Math.random() < 0.5 ? 0 : 255, i, i + 3)
    image.data[i + 3] = Math.random() ** 1.5 * STRENGTH
  }
  context.putImageData(image, 0, 0)
  return canvas.toDataURL()
}

/**
 * Butiran halus pada latar gradasi. Dibuat kode di perangkat pengunjung, bukan berkas gambar, dan
 * dipasang lewat background.css. Mengembalikan fungsi untuk menghentikannya.
 */
export function startGrain() {
  const tile = createTile()
  if (!tile) return
  const { style } = document.documentElement
  // Satu titik tepat satu piksel layar supaya tajam. Di layar yang sangat rapat, dua piksel.
  const fit = () => {
    const density = devicePixelRatio < 2 ? devicePixelRatio : devicePixelRatio / 2
    style.setProperty('--ubin', `${TILE / density}px`)
  }
  fit()
  style.setProperty('--butiran', `url(${tile})`)
  // Kerapatan layar berubah saat halaman diperbesar atau dipindah ke monitor lain.
  window.addEventListener('resize', fit)
  return () => window.removeEventListener('resize', fit)
}
