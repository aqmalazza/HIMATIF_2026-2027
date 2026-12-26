/** Sama dengan pemilih di arrange.css. */
const DEFERRED = '.bidang:not(.pengurus), .departement'

/**
 * Pekerjaan untuk menyusun section yang ditunda (arrange.css), satu per section dari atas ke bawah.
 * Dikerjakan sebelum animasinya disiapkan, karena animasi membaca letak section-nya.
 */
export function arrangeSections() {
  const moved = new AbortController()
  const { signal } = moved
  const stop = () => moved.abort()
  // Gulir di atas tirai pembuka tidak sampai ke sini, karena ditahan curtain.ts.
  for (const name of ['wheel', 'touchmove'])
    window.addEventListener(name, stop, { signal, passive: true })
  window.addEventListener('keydown', ({ key }) => key !== 'Tab' && stop(), { signal })

  /**
   * Letak section baru pasti setelah semuanya tersusun, dan Safari tidak menahan posisi gulirnya.
   * Jadi yang sedang dipilih dengan tombol Tab, atau tujuan tautan langsung, didatangi sekali lagi.
   * Jika pengunjung sudah menggulir sendiri, posisinya tidak diubah.
   */
  function returnToTarget() {
    if (signal.aborted) return
    stop()
    const focused = document.activeElement?.closest('main, footer') && document.activeElement
    const linked = location.hash && document.getElementById(location.hash.slice(1))
    if (focused) focused.scrollIntoView({ behavior: 'instant', block: 'nearest' })
    else if (linked) linked.scrollIntoView({ behavior: 'instant' })
  }

  const jobs = [...document.querySelectorAll<HTMLElement>(DEFERRED)].map((section) => () => {
    section.toggleAttribute('data-tersusun', true)
    // Dibaca supaya section ini tersusun sekarang juga, tidak menumpuk dengan yang berikutnya.
    void section.offsetHeight
  })
  return [...jobs, returnToTarget]
}
