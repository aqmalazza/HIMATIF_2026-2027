/**
 * Menandai setiap elemen dengan `data-masuk` sekali, saat masuk layar. Geraknya diatur CSS, jadi
 * banyak elemen cukup memakai satu pengamat. Mengembalikan fungsi untuk menghentikannya.
 */
export function markEntering(elements: Iterable<Element>) {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue
        target.toggleAttribute('data-masuk', true)
        observer.unobserve(target)
      }
    },
    // Yang sudah terlewati di atas layar ikut ditandai. Dari bawah, menunggu sampai terlihat sedikit.
    { rootMargin: '99999px 0px -10%' },
  )
  for (const element of elements) observer.observe(element)
  return () => observer.disconnect()
}
