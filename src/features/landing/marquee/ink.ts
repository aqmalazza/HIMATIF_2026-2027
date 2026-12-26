/**
 * Cetakan huruf teks berjalan untuk kartu grafis. Kepingan logo yang lewat di depan teks memakainya
 * untuk menampilkan huruf di permukaannya (logo-stage/gl/shaders/shard.ts).
 */
export type Ink = {
  /** Gambar satu ulangan teks: putih di huruf, tembus pandang di luarnya. */
  image: HTMLCanvasElement
  /** Bertambah setiap kali gambarnya dibuat ulang. */
  version: number
  /** Tepi kiri ulangan di layar, letak dari atas halaman, lebar ulangan, dan tinggi gambar. */
  left: number
  top: number
  width: number
  height: number
}

/** Gambar dibuat paling lebar sekian piksel, supaya hemat memori. */
const WIDEST = 2048

export function createInk(): Ink {
  const image = document.createElement('canvas')
  return { image, version: 0, left: 0, top: 0, width: 0, height: 0 }
}

/**
 * Menggambar ulang hurufnya. Letak tiap huruf diambil dari halaman, jadi jaraknya persis sama
 * dengan yang tampil di semua peramban.
 */
export function drawInk(ink: Ink, word: HTMLElement) {
  const repeat = word.parentElement!
  const box = repeat.getBoundingClientRect()
  // Jarak ke ulangan berikutnya, termasuk sela di antaranya.
  const width = repeat.nextElementSibling!.getBoundingClientRect().left - box.left
  const text = word.firstChild
  const context = ink.image.getContext('2d')
  if (!text || !context || !width) return
  const scale = Math.min(devicePixelRatio, WIDEST / width)
  // Huruf sedikit lebih tinggi daripada kotaknya, jadi gambarnya dilebihkan di atas dan bawah.
  const spare = box.height * 0.15
  Object.assign(ink, {
    width,
    height: box.height + spare * 2,
    top: box.top + scrollY - spare,
    version: ink.version + 1,
  })
  ink.image.width = Math.round(ink.width * scale)
  ink.image.height = Math.round(ink.height * scale)
  context.scale(ink.image.width / ink.width, ink.image.height / ink.height)

  const style = getComputedStyle(word)
  context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
  context.fillStyle = '#fff'
  const { fontBoundingBoxAscent: up, fontBoundingBoxDescent: down } = context.measureText('H')
  const baseline = spare + (box.height - up - down) / 2 + up
  const range = document.createRange()
  ;[...text.textContent!].forEach((letter, index) => {
    range.setStart(text, index)
    range.setEnd(text, index + 1)
    context.fillText(letter, range.getBoundingClientRect().left - box.left, baseline)
  })
}
