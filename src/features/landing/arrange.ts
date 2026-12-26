/** Sama dengan pemilih di arrange.css. */
const DEFERRED = '.bidang:not(.pengurus), .departement'

/**
 * Pekerjaan untuk menyusun section yang ditunda (arrange.css), satu per section dari atas ke bawah.
 * Dikerjakan sebelum animasinya disiapkan, karena animasi membaca letak section-nya.
 */
export function arrangeSections() {
  const moved = new AbortController()
  // Gulir di atas tirai pembuka tidak sampai ke sini, karena ditahan curtain.ts.
  for (const name of ['wheel', 'touchmove', 'keydown'])
    window.addEventListener(name, () => moved.abort(), { signal: moved.signal, passive: true })

  /**
   * Tautan langsung ke satu section dituju sekali lagi, karena letaknya baru pasti setelah semua
   * section tersusun. Jika pengunjung sudah menggulir sendiri, posisinya tidak diubah.
   */
  function returnToTarget() {
    const target = location.hash && document.getElementById(location.hash.slice(1))
    if (target && !moved.signal.aborted) target.scrollIntoView({ behavior: 'instant' })
    moved.abort()
  }

  const jobs = [...document.querySelectorAll<HTMLElement>(DEFERRED)].map((section) => () => {
    section.toggleAttribute('data-tersusun', true)
    // Dibaca supaya section ini tersusun sekarang juga, tidak menumpuk dengan yang berikutnya.
    void section.offsetHeight
  })
  return [...jobs, returnToTarget]
}
