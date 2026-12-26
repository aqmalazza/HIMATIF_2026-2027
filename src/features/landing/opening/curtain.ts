/** Waktu tayang terpendek sejak halaman diminta, supaya tirainya tidak hanya berkedip. */
const SHORTEST = 2000
/** Lama angka dan garisnya menyusul kemajuan terakhir. Sama dengan transisi di opening.css. */
const CATCH_UP = 550

/**
 * Mengatur tirai pembuka. Tirainya bertahan sampai `open` dipanggil, atau sampai pengunjung memilih
 * melanjutkan tanpa animasi. `prepare` dijalankan tepat sebelum halamannya terlihat. Tampilannya di
 * opening.css.
 */
export function createOpening(prepare: () => void) {
  const root = document.documentElement
  const curtain = document.querySelector<HTMLElement>('[data-pembuka]')
  const stop = new AbortController()
  const { signal } = stop

  const isOpen = () => root.hasAttribute('data-dibuka')
  function open() {
    prepare()
    root.toggleAttribute('data-dibuka', true)
    // Ditahan restart.ts supaya mulai dari atas. Tombol Kembali tetap mengingat posisi terakhir.
    history.scrollRestoration = 'auto'
    stop.abort()
  }

  function progress(value: number) {
    curtain?.removeAttribute('data-tunggu')
    curtain?.style.setProperty('--muat', value.toFixed(2))
  }

  if (curtain && !isOpen()) {
    curtain.toggleAttribute('data-siap', true)
    // Halaman yang dimuat ulang mulai lagi dari atas (restart.ts). Sebagian browser baru mengembalikan
    // posisi gulirnya setelah halaman selesai dimuat, jadi dilakukan sekali lagi saat itu.
    if (history.scrollRestoration === 'manual') {
      const rewind = () => scrollTo({ top: 0, behavior: 'instant' })
      rewind()
      window.addEventListener('load', rewind, { signal, once: true })
    }
    curtain.querySelector('[data-lewati]')?.addEventListener('click', open, { signal })
    // Halaman di balik tirai tidak ikut bergulir.
    for (const name of ['wheel', 'touchmove'])
      curtain.addEventListener(
        name,
        (event) => {
          event.preventDefault()
          event.stopPropagation()
        },
        { signal, passive: false },
      )
    // Pengguna keyboard yang sudah berpindah ke isi halaman tidak boleh tertutup tirai.
    document.addEventListener(
      'focusin',
      ({ target }) => {
        if (!curtain.contains(target as Node)) open()
      },
      { signal },
    )
  }

  return {
    isOpen,
    open,
    progress,
    /** Tetap menunggu kartu grafis. Tombol untuk melanjutkan tanpa animasi segera muncul. */
    wait: () => curtain?.toggleAttribute('data-tunggu', true),
    /** Menunggu sampai angkanya terlihat penuh. */
    async finish() {
      progress(1)
      if (isOpen()) return
      await new Promise((done) =>
        setTimeout(done, Math.max(CATCH_UP, SHORTEST - performance.now())),
      )
    },
    /** Berhenti mendengarkan. Tirai yang sudah terbuka tetap terbuka. */
    stop: () => stop.abort(),
  }
}
