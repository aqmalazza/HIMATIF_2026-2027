/** Sama dengan pemilih di arrange.css. */
const DEFERRED = '.bidang:not(.pengurus), .departement'

/**
 * Letak section baru pasti setelah semuanya tersusun, dan Safari tidak menahan posisi gulirnya.
 * Jadi yang sedang dipilih dengan tombol Tab, atau tujuan tautan langsung, didatangi sekali lagi.
 */
function returnToTarget() {
  const focused = document.activeElement?.closest('main, footer') && document.activeElement
  const linked = location.hash && document.getElementById(location.hash.slice(1))
  if (focused) focused.scrollIntoView({ behavior: 'instant', block: 'nearest' })
  else if (linked) linked.scrollIntoView({ behavior: 'instant' })
}

/**
 * Menyusun section yang ditunda (arrange.css). `jobs` mengerjakannya satu per satu dari atas ke
 * bawah selama tirai masih menutup halaman, sebelum animasi membaca letaknya. `finish` menyusun
 * semua sisanya sekaligus, supaya halaman tidak bergeser lagi setelah terlihat.
 */
export function arrangeSections() {
  const waiting = [...document.querySelectorAll<HTMLElement>(DEFERRED)]
  function arrange(count: number) {
    const sections = waiting.splice(0, count)
    if (!sections.length) return
    for (const section of sections) section.toggleAttribute('data-tersusun', true)
    // Dibaca supaya tersusun sekarang juga, tidak menumpuk dengan pekerjaan berikutnya.
    void document.body.offsetHeight
    if (!waiting.length) returnToTarget()
  }
  return { jobs: waiting.map(() => () => arrange(1)), finish: () => arrange(waiting.length) }
}
