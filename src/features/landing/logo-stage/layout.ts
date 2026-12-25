import { logoSizes } from './mesh/build-mesh'

export type StageElements = {
  canvas: HTMLCanvasElement
  hero: HTMLElement
  /** Wadah kedua gambar logo diam, dan gambarnya. */
  stage: HTMLElement
  logos: HTMLElement[]
  title: HTMLElement
  /** Teks berjalan, tempat panggung berakhir. */
  end: HTMLElement
}

export function findElements(): StageElements | undefined {
  const canvas = document.querySelector<HTMLCanvasElement>('[data-kanvas-logo]')
  const hero = document.getElementById('beranda')
  const stage = hero?.querySelector<HTMLElement>('[data-tempat-logo]')
  const title = hero?.querySelector('h1')
  const end = document.querySelector<HTMLElement>('[data-akhir-panggung]')
  const logos = [...document.querySelectorAll<HTMLElement>('[data-logo]')]
  if (canvas && hero && stage && title && end && logos.length)
    return { canvas, hero, stage, logos, title, end }
}

/** Mengukur letak semua bagian panggung, dalam piksel halaman. */
export function measure({ canvas, logos, title, end }: StageElements) {
  const homes = [
    [0, 0, 0],
    [0, 0, 0],
  ] as [x: number, y: number, scale: number][]
  for (const image of logos) {
    const box = image.getBoundingClientRect()
    const logo = Number(image.dataset.logo)
    homes[logo] = [
      box.left + box.width / 2,
      box.top + scrollY + box.height / 2,
      box.width / logoSizes[logo]!.width,
    ]
  }
  // Kotak teks judul: titik tengah, lalu setengah lebar dan setengah tingginya.
  const lines = [...title.children].map((line) => line.getBoundingClientRect())
  const left = Math.min(...lines.map((line) => line.left))
  const right = Math.max(...lines.map((line) => line.right))
  const [top, bottom] = [lines[0]!.top + scrollY, lines.at(-1)!.bottom + scrollY]
  return {
    width: canvas.clientWidth,
    height: canvas.clientHeight,
    homes,
    quiet: [(left + right) / 2, (top + bottom) / 2, (right - left) / 2, (bottom - top) / 2],
    end: end.offsetTop,
    /** Setelah titik ini panggungnya tidak terlihat lagi. */
    bottom: end.offsetTop + end.offsetHeight,
  }
}
export type Layout = ReturnType<typeof measure>
