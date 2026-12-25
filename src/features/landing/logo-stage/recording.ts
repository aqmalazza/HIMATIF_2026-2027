/*
 * Rekaman panggung logo untuk perangkat tanpa kartu grafis. Dibuat dari mesin 3D yang sama oleh
 * scripts/rekam-logo.mts, jadi bentuk dan kilaunya sama. Diputar sebagai gambar bergerak biasa,
 * karena peramban membacanya di luar jalur utama halaman sehingga gulir tetap ringan.
 */
const files = {
  malam: [
    new URL('./rekaman/himatif-malam.avif', import.meta.url),
    new URL('./rekaman/kabinet-malam.avif', import.meta.url),
  ],
  cerah: [
    new URL('./rekaman/himatif-cerah.avif', import.meta.url),
    new URL('./rekaman/kabinet-cerah.avif', import.meta.url),
  ],
}
/** Lebar logo dibanding lebar bingkai rekaman. Sama dengan skrip perekamnya. */
const LOGO = 0.46

/** Memutar rekaman. Mengembalikan fungsi untuk menghentikannya. */
export function startRecording() {
  const root = document.documentElement
  const stage = document.querySelector<HTMLElement>('[data-rekaman]')
  const logos = [...document.querySelectorAll<HTMLElement>('[data-logo]')]
  const hero = document.getElementById('beranda')
  const { connection } = navigator as { connection?: { saveData?: boolean } }
  // Tanpa rekaman, kedua logo tetap berayun sebagai gambar.
  if (!stage || !hero || logos.length !== 2 || connection?.saveData) return

  const stop = new AbortController()
  const { signal } = stop

  function place() {
    // offset* tidak terpengaruh ayunan pada gambarnya.
    logos.forEach((logo, i) => {
      const image = stage!.children[i] as HTMLElement | undefined
      if (!image) return
      const parent = logo.offsetParent!.getBoundingClientRect()
      const style = getComputedStyle(logo)
      const middle = style.translate === 'none' ? 0.5 : 0
      const x = parent.left + logo.offsetLeft + logo.offsetWidth * middle
      const y = parent.top + scrollY + logo.offsetTop + logo.offsetHeight * middle
      const size = logo.offsetWidth / LOGO
      image.style.width = `${size}px`
      image.style.left = `${x - size / 2}px`
      image.style.top = `${y - size / 2}px`
    })
  }

  /** Rekamannya memudar begitu hero terlewati, lalu berhenti supaya gulir berikutnya ringan. */
  function follow() {
    const seen = Math.min(1, Math.max(0, 1.2 - (scrollY / stage!.clientHeight) * 2))
    stage!.style.setProperty('--tampak', String(seen))
    stage!.style.visibility = seen ? '' : 'hidden'
  }

  async function load() {
    const theme = root.dataset.tema === 'cerah' ? 'cerah' : 'malam'
    const images = files[theme].map(({ href }) =>
      Object.assign(new Image(), { src: href, alt: '' }),
    )
    try {
      await Promise.all(images.map((image) => image.decode()))
    } catch {
      // Peramban lama tidak mengenal formatnya. Logonya tetap berayun.
      return
    }
    // Selama menunggu, temanya bisa saja sudah diganti lagi.
    if (signal.aborted || theme !== (root.dataset.tema === 'cerah' ? 'cerah' : 'malam')) return
    // Keduanya dipasang bersamaan supaya mulai dari gambar pertama yang sama.
    stage!.replaceChildren(...images)
    place()
    follow()
    root.dataset.panggungHidup = ''
    root.dataset.fase = 'utuh'
  }

  const resize = new ResizeObserver(() => stage.children.length && place())
  resize.observe(hero)
  resize.observe(stage)
  window.addEventListener('scroll', follow, { signal, passive: true })
  document.addEventListener('tema', () => void load(), { signal })
  void load()

  return () => {
    stop.abort()
    resize.disconnect()
    stage.replaceChildren()
    delete root.dataset.panggungHidup
    delete root.dataset.fase
  }
}
