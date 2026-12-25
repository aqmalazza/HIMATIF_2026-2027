import { useEffect, useState } from 'react'

/** Header tampil ringkas selama hero, Tentang, dan teks berjalan di layar. */
export function useCompact() {
  const [compact, setCompact] = useState(true)
  /** Benar sebelum ada teks yang lewat di bawah header. */
  const [top, setTop] = useState(true)

  useEffect(() => {
    const opening = document.querySelector('[data-akhir-panggung]')
    if (!opening) return
    // Selesai begitu tepi bawah teks berjalan melewati tengah layar. Beberapa laporan bisa datang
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
