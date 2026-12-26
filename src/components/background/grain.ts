/** Lebar ubin acak yang diulang, dalam titik. Cukup besar supaya ulangannya tidak terlihat. */
const TILE = 256
/** Kepekatan paling tinggi satu titik, dari 255. */
const STRENGTH = 34
/** Login dan dashboard dipakai untuk membaca dan mengisi data, jadi butirannya lebih tipis. */
const FAINT = 16
/** Banyaknya tingkat kepekatan. Sedikit tingkat membuat gambarnya jauh lebih kecil. */
const LEVELS = 7

/** Ubin berisi titik terang dan gelap acak yang sebagian besar hampir tembus pandang. */
function createTile(strength: number) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = TILE
  // Dibuat di prosesor. Membaca hasilnya kembali dari kartu grafis akan menahan halaman.
  const context = canvas.getContext('2d', { willReadFrequently: true })
  if (!context) return
  const image = context.createImageData(TILE, TILE)
  for (let i = 0; i < image.data.length; i += 4) {
    const level = Math.round(Math.random() ** 1.5 * LEVELS)
    // Titik yang tembus pandang dibiarkan sama semua, supaya mudah dimampatkan.
    if (!level) continue
    image.data.fill(Math.random() < 0.5 ? 0 : 255, i, i + 3)
    image.data[i + 3] = (level / LEVELS) * strength
  }
  context.putImageData(image, 0, 0)
  return canvas.toDataURL()
}

/**
 * Butiran halus pada latar gradasi. Dibuat kode di perangkat pengunjung, bukan berkas gambar, dan
 * dipasang lewat background.css. Mengembalikan fungsi untuk menghentikannya.
 */
export const startGrain = () => start(STRENGTH)

export const startFaintGrain = () => start(FAINT)

function start(strength: number) {
  const tile = createTile(strength)
  if (!tile) return
  const surfaces = document.querySelectorAll<HTMLElement>('.cahaya, .bidang, [data-butiran]')
  // Satu titik tepat satu piksel layar supaya tajam. Di layar yang sangat rapat, dua piksel.
  const fit = () => {
    const density = devicePixelRatio < 2 ? devicePixelRatio : devicePixelRatio / 2
    surfaces.forEach(({ style }) => style.setProperty('--ubin', `${TILE / density}px`))
  }
  fit()
  // Mengurai gambarnya makan waktu, jadi tiap latar baru diisi saat sudah dekat dengan layar.
  const observer = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue
        ;(target as HTMLElement).style.setProperty('--butiran', `url(${tile})`)
        observer.unobserve(target)
      }
    },
    { rootMargin: '100% 0px' },
  )
  surfaces.forEach((surface) => observer.observe(surface))
  // Kerapatan layar berubah saat halaman diperbesar atau dipindah ke monitor lain.
  window.addEventListener('resize', fit)
  return () => {
    observer.disconnect()
    window.removeEventListener('resize', fit)
  }
}
