/**
 * Mengerjakan persiapan satu per satu saat peramban senggang, supaya pembukaan halaman tidak
 * tersendat. Dimulai setelah halaman selesai dimuat. Mengembalikan fungsi pembatalnya.
 */
export function runWhenIdle(jobs: (() => unknown)[]) {
  const queue = [...jobs]
  let cancelled = false
  const later = (run: () => void) => {
    // Safari belum punya requestIdleCallback.
    if ('requestIdleCallback' in window) requestIdleCallback(run, { timeout: 800 })
    else setTimeout(run, 50)
  }
  const next = () => {
    const job = cancelled ? undefined : queue.shift()
    if (!job) return
    job()
    later(next)
  }
  if (document.readyState === 'complete') later(next)
  else window.addEventListener('load', () => later(next), { once: true })
  return () => {
    cancelled = true
  }
}
