/** Menjalankan `run` saat peramban senggang. Safari belum punya requestIdleCallback. */
function whenIdle(run: () => void) {
  if ('requestIdleCallback' in window) requestIdleCallback(run, { timeout: 800 })
  else setTimeout(run, 50)
}

/** Memberi peramban kesempatan mengerjakan hal lain sebelum langkah berikutnya. */
export const waitUntilIdle = () => new Promise<void>(whenIdle)

/**
 * Mengerjakan persiapan satu per satu saat peramban senggang, supaya pembukaan halaman tidak
 * tersendat. Dimulai setelah halaman selesai dimuat. Mengembalikan fungsi pembatalnya.
 */
export function runWhenIdle(jobs: (() => unknown)[]) {
  const queue = [...jobs]
  let cancelled = false
  const next = () => {
    const job = cancelled ? undefined : queue.shift()
    if (!job) return
    job()
    whenIdle(next)
  }
  if (document.readyState === 'complete') whenIdle(next)
  else window.addEventListener('load', () => whenIdle(next), { once: true })
  return () => {
    cancelled = true
  }
}
