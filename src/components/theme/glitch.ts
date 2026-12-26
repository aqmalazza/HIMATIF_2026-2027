import { clamp, random, smooth } from '@/components/motion/math'

/** Gangguannya menguat dulu di tema lama, lalu mereda selama tema baru menyapu masuk (milidetik). */
const RISE = 190
const SWEEP = 860
/** Susunan pita diacak ulang setiap sekian milidetik. */
const HOLD = 80
/** Banyaknya baris yang berganti bergiliran, pita yang bergeser, dan garis warna. */
const ROWS = 14
const BANDS = 8
const LINES = 3
/** Jika satu frame lebih lama dari ini tiga kali berturut-turut, pitanya dilepas. */
const SLOW = 45

/** Baris-baris layar yang tingginya tidak sama, dari atas ke bawah. Semua satuannya bagian layar. */
export function rowsOf(count: number, next: () => number) {
  const heights = Array.from({ length: count }, () => 0.35 + next() * 1.65)
  const total = heights.reduce((sum, height) => sum + height, 0)
  let top = 0
  return heights.map((height) => {
    const row = { top, height: height / total, delay: next() * 0.34, fromRight: next() > 0.5 }
    top += row.height
    return row
  })
}

/** Bagian tema baru yang sudah terlihat: setiap baris menyapu dari salah satu sisi layar. */
export function maskAt(
  rows: ReturnType<typeof rowsOf>,
  progress: number,
  width: number,
  height: number,
) {
  const parts = rows.map(({ top, height: share, delay, fromRight }) => {
    const swept = width * (1 - (1 - clamp((progress - delay) / 0.52)) ** 4)
    const [from, to] = fromRight ? [width - swept, width] : [0, swept]
    // Satu piksel lebih, supaya tidak ada celah di antara dua baris.
    const [y, bottom] = [top * height, (top + share) * height + 1]
    return `M${[from, y].map((value) => value.toFixed(1)).join(' ')}H${to.toFixed(1)}V${bottom.toFixed(1)}H${from.toFixed(1)}Z`
  })
  return `path('${parts.join('')}')`
}

const SVG = 'http://www.w3.org/2000/svg'

function create(name: string, attributes: Record<string, string | number>, parent: Element) {
  const element = document.createElementNS(SVG, name)
  for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, String(value))
  parent.append(element)
  return element
}

/**
 * Saringan yang menggeser isi di belakang satu pita dan memisahkan warnanya. Merah hanya dipakai di
 * tempat kedua salinannya bertemu, jadi tepi yang terpisah selalu cyan atau biru seperti logo
 * kabinet, di tema gelap maupun cerah.
 */
function createFilter(id: string, parent: Element) {
  const box = { x: 0, y: 0, width: 1, height: 1 }
  const filter = create('filter', { id, ...box, 'color-interpolation-filters': 'sRGB' }, parent)
  const left = create('feOffset', { in: 'SourceGraphic', result: 'kiri' }, filter)
  const right = create('feOffset', { in: 'SourceGraphic', result: 'kanan' }, filter)
  const blend = (a: string, b: string, mode: string, result: string) =>
    create('feBlend', { in: a, in2: b, mode, result }, filter)
  const keep = (input: string, red: number, green: number, blue: number, result: string) =>
    create(
      'feColorMatrix',
      {
        in: input,
        values: `${red} 0 0 0 0  0 ${green} 0 0 0  0 0 ${blue} 0 0  0 0 0 0 1`,
        result,
      },
      filter,
    )
  blend('kiri', 'kanan', 'darken', 'irisan')
  blend('kiri', 'kanan', 'lighten', 'gabungan')
  keep('irisan', 1, 0, 0, 'merah')
  keep('kiri', 0, 1, 0, 'hijau')
  keep('gabungan', 0, 0, 1, 'biru')
  blend('merah', 'hijau', 'lighten', 'sebagian')
  blend('sebagian', 'biru', 'lighten', 'akhir')
  return (moved: number, split: number) => {
    left.setAttribute('dx', (moved - split).toFixed(1))
    right.setAttribute('dx', (moved + split).toFixed(1))
  }
}

/** Lapisan gangguan di atas seluruh halaman: pita-pita yang bergeser dan beberapa garis warna. */
function createLayer(next: () => number) {
  const layer = document.createElement('div')
  layer.className = 'gangguan'
  layer.ariaHidden = 'true'
  const svg = create('svg', { width: 0, height: 0 }, layer)
  const add = (className: string) => {
    const element = document.createElement('i')
    element.className = className
    layer.append(element)
    return element
  }
  const bands = Array.from({ length: BANDS }, (_, index) => {
    const push = createFilter(`gangguan-${index}`, svg)
    const element = add('gangguan-pita')
    element.style.setProperty('backdrop-filter', `url(#gangguan-${index})`)
    return { element, push, reach: 0 }
  })
  const lines = Array.from({ length: LINES }, () => add('gangguan-garis'))
  document.body.append(layer)

  return {
    remove: () => layer.remove(),
    lighten: () => bands.splice(0).forEach(({ element }) => element.remove()),
    /** Pita dan garisnya pindah tempat. Makin lemah gangguannya, makin tipis pitanya. */
    shuffle(strength: number) {
      bands.forEach((band, index) => {
        band.reach = (next() * 2 - 1) * (0.25 + 0.75 * next())
        const height = (1 + next() ** 2 * 15) * (0.35 + 0.65 * strength)
        band.element.style.top = `${((index + next()) * (100 / BANDS)).toFixed(1)}%`
        band.element.style.height = `${height.toFixed(1)}%`
      })
      for (const { style } of lines) {
        style.top = `${(next() * 100).toFixed(1)}%`
        style.left = `${(next() * 85).toFixed(1)}%`
        style.width = `${(4 + next() * 22).toFixed(1)}%`
      }
    },
    draw(strength: number, held: number) {
      const width = innerWidth
      const reach = Math.min(120, width * 0.11) * strength * (1 - 0.45 * held)
      const split = Math.min(8, 2 + width * 0.0045) * strength
      for (const band of bands) band.push(band.reach * reach, split)
      layer.style.setProperty('--kuat', strength.toFixed(3))
    },
  }
}

/**
 * Menjalankan `change` (mengganti tema) di balik gangguan sinyal. Layarnya bergeser per pita dan
 * warnanya terpisah, baris-baris tema baru menyapu masuk bergiliran, lalu semuanya merapat lagi.
 */
export async function glitchTo(change: () => void) {
  const next = random(Math.floor(performance.now()) + 1)
  const layer = createLayer(next)
  const start = performance.now()
  let [frame, last, turn, slow, swept] = [0, start, -1, 0, 0]

  function tick(now: number) {
    frame = requestAnimationFrame(tick)
    const strength = swept
      ? 1 - smooth(0.2, 1, (now - swept) / SWEEP)
      : smooth(0, 1, (now - start) / RISE)
    slow = swept && now - last > SLOW ? slow + 1 : 0
    last = now
    if (slow > 2) layer.lighten()
    const held = (now - start) / HOLD
    if (Math.floor(held) !== turn) {
      turn = Math.floor(held)
      layer.shuffle(strength)
    }
    layer.draw(strength, held - turn)
  }
  frame = requestAnimationFrame(tick)

  try {
    await new Promise((done) => setTimeout(done, RISE))
    const transition = document.startViewTransition(change)
    await transition.ready
    // Di HP, gambar halamannya bisa lebih tinggi daripada layar yang terlihat.
    const [width, height] = [innerWidth, Math.max(innerHeight, screen.height)]
    const rows = rowsOf(ROWS, next)
    const steps = Array.from({ length: 31 }, (_, index) => index / 30)
    document.documentElement.animate(
      { clipPath: steps.map((step) => maskAt(rows, step, width, height)) },
      { duration: SWEEP, pseudoElement: '::view-transition-new(root)' },
    )
    swept = performance.now()
    await transition.finished
  } catch {
    // Peramban membatalkan geraknya, misalnya saat tabnya ditinggalkan. Temanya tetap berganti.
  } finally {
    cancelAnimationFrame(frame)
    layer.remove()
  }
}
