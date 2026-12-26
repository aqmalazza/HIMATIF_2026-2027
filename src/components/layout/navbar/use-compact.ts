import { useEffect, useState } from 'react'

/** Header tampil ringkas dari hero sampai section terakhir yang bertanda data-header-ringkas. */
export function useCompact() {
  const [compact, setCompact] = useState(true)
  /** Benar sebelum ada teks yang lewat di bawah header. */
  const [top, setTop] = useState(true)

  useEffect(() => {
    const opening = [...document.querySelectorAll('[data-header-ringkas]')].at(-1)
    if (!opening) return
    // Selesai begitu tepi bawah bagian pembuka yang terakhir melewati tengah layar. Beberapa laporan bisa datang
    // sekaligus saat halaman digulir begitu dibuka, jadi yang dipakai selalu yang terakhir.
    const observer = new IntersectionObserver((all) => setCompact(all.at(-1)!.isIntersecting), {
      rootMargin: '-50% 0px 1000000px 0px',
    })
    observer.observe(opening)
    const title = new IntersectionObserver((all) => setTop(all.at(-1)!.isIntersecting), {
      threshold: 1,
      rootMargin: '-80px 0px 1000000px 0px',
    })
    const heading = document.querySelector('h1')
    if (heading) title.observe(heading)
    return () => {
      observer.disconnect()
      title.disconnect()
    }
  }, [])

  return { compact, top }
}
