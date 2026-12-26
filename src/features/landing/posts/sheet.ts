import { facesUs, sliceTransform, uprightOf, type Point } from './ribbon'

/**
 * Satu gambar yang bisa dilengkungkan. Gambarnya dibagi menjadi beberapa irisan tegak, dan setiap
 * irisan diletakkan di antara dua titik yang berurutan. Kartu grafis cukup memindahkan irisannya,
 * tanpa melukis ulang. `flying` untuk kartu yang terbang ke kisi: selalu di atas segalanya.
 */
export function createSheet(layer: HTMLElement, image: Element, count: number, flying = false) {
  const slices = Array.from({ length: count }, () => {
    const element = document.createElement('span')
    const inside = document.createElement('span')
    element.className = 'berita-irisan'
    element.toggleAttribute('data-terbang', flying)
    inside.append(image.cloneNode(true))
    element.append(inside)
    layer.append(element)
    return { element, inside, front: undefined as boolean | undefined }
  })
  let [width, height, shown] = [1, 1, true]

  function hide() {
    if (!shown) return
    shown = false
    for (const { element } of slices) element.style.visibility = 'hidden'
  }
  hide()

  return {
    hide,
    resize(fullWidth: number, fullHeight: number) {
      ;[width, height] = [fullWidth / count, fullHeight]
      for (const slice of slices) {
        const { element, inside } = slice
        // Bagian gambarnya dihitung ulang dengan lebar yang baru.
        slice.front = undefined
        // Lebih lebar sedikit, supaya tidak ada celah di antara dua irisan.
        element.style.width = `${width + 1}px`
        element.style.height = `${height}px`
        inside.style.width = `${fullWidth}px`
      }
    },
    show(points: Point[], eye: number, up = uprightOf(points)) {
      slices.forEach((slice, index) => {
        const [from, to] = [points[index]!, points[index + 1]!]
        const front = facesUs(from, to, eye)
        const { element, inside } = slice
        element.style.transform = sliceTransform(front ? to : from, front ? from : to, {
          width,
          height,
          eye,
          up,
        })
        if (front === slice.front) return
        slice.front = front
        // Dilihat dari belakang pun gambarnya tidak terbalik.
        const part = front ? count - 1 - index : index
        inside.style.left = `${-part * width}px`
        element.toggleAttribute('data-depan', front)
      })
      if (shown) return
      shown = true
      for (const { element } of slices) element.style.visibility = ''
    },
    remove() {
      for (const { element } of slices) element.remove()
    },
  }
}
