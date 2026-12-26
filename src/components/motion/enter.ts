/**
 * Menahan setiap elemen dengan `data-menunggu`, lalu menggantinya dengan `data-masuk` sekali, saat
 * elemennya masuk layar. Geraknya diatur CSS, jadi banyak elemen cukup memakai satu pengamat, dan
 * elemen yang ditambahkan belakangan langsung terlihat. Mengembalikan fungsi untuk menghentikannya.
 *
 * `inside` adalah seberapa jauh elemennya masuk dari bawah layar, dalam persen tinggi layar.
 */
export function markEntering(elements: Iterable<Element>, inside = 10) {
  const all = [...elements]
  const observer = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue
        target.removeAttribute('data-menunggu')
        target.toggleAttribute('data-masuk', true)
        observer.unobserve(target)
      }
    },
    // Yang sudah terlewati di atas layar ikut ditandai.
    { rootMargin: `99999px 0px -${inside}%` },
  )
  for (const element of all) {
    element.toggleAttribute('data-menunggu', true)
    observer.observe(element)
  }
  return () => {
    observer.disconnect()
    for (const element of all)
      for (const name of ['data-menunggu', 'data-masuk']) element.removeAttribute(name)
  }
}
