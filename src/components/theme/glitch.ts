import { clamp, random } from '@/components/motion/math'
import { restFarSections } from './rest-sections'

/** Baris-baris warna baru menyapu sampai menutup layar, lalu gangguannya mereda (milidetik). */
const SWEEP = 620
const SETTLE = 300
const TOTAL = SWEEP + SETTLE
/** Tema aslinya diganti di sini (0 sampai 1), saat kira-kira separuh layar sudah tersapu. */
const TRADE = 0.34
/**
 * Tebal baris dan garisnya dalam piksel: paling tipis, paling tebal, dan sampai bagian mana dari
 * semuanya (0 sampai 1) ukuran itu dipakai. Separuhnya tipis, sebagian sedang, sisanya tebal.
 */
const SIZES = [
  { least: 2, most: 6, until: 0.5 },
  { least: 9, most: 18, until: 0.84 },
  { least: 24, most: 42, until: 1 },
]
/** Banyaknya garis yang menggeser isi di belakangnya, dan serpih warna. */
const LINES = 26
const CHIPS = 40
/** Setiap garis pindah tempat sekian milidetik sekali. */
const HOP = 65
/** Sejauh apa isi di belakang garis bergeser, dari yang lemah ke yang kuat, dan pisah warnanya. */
const SHIFTS = [
  [8, 2],
  [-13, 3],
  [22, 4],
  [-34, 5],
  [50, 6],
  [-68, 7],
] as const

/** Tebal satu garis: tipis, sedang, atau tebal, secara acak. */
export function thickness(next: () => number) {
  const kind = next()
  const { least, most } = SIZES.find(({ until }) => kind <= until)!
  return least + (most - least) * next()
}

/** Baris-baris setinggi `screen` piksel, dari atas ke bawah. Hasilnya dalam bagian layar. */
export function rowsOf(screen: number, next: () => number) {
  const heights: number[] = []
  let total = 0
  while (total < screen) {
    heights.push(thickness(next))
    total += heights.at(-1)!
  }
  let top = 0
  return heights.map((height) => {
    const row = { top, height: height / total, delay: next() * 0.42, fromRight: next() > 0.5 }
    top += row.height
    return row
  })
}

/**
 * Bagian layar yang sudah tersapu, atau dengan `rest` sisanya yang belum. Setiap baris menyapu dari
 * salah satu sisi layar.
 */
export function maskAt(
  rows: ReturnType<typeof rowsOf>,
  progress: number,
  width: number,
  height: number,
  rest = false,
) {
  const parts = rows.map(({ top, height: share, delay, fromRight }) => {
    const swept = width * (1 - (1 - clamp((progress - delay) / 0.58)) ** 3)
    const edge = fromRight ? width - swept : swept
    const [from, to] = fromRight === rest ? [0, edge] : [edge, width]
    // Satu piksel lebih, supaya tidak ada celah di antara dua baris.
    const [y, bottom] = [top * height, (top + share) * height + 1]
    return `M${from.toFixed(0)} ${y.toFixed(1)}H${to.toFixed(0)}V${bottom.toFixed(1)}H${from.toFixed(0)}Z`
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
 * Saringan yang menggeser isi di belakang satu garis dan memisahkan warnanya. Merah hanya dipakai di
 * tempat kedua salinannya bertemu, jadi tepi yang terpisah selalu cyan atau biru seperti logo
 * kabinet, di tema gelap maupun cerah.
 */
function createFilter(id: string, [moved, split]: readonly [number, number], parent: Element) {
  const box = { x: 0, y: 0, width: 1, height: 1 }
  const filter = create('filter', { id, ...box, 'color-interpolation-filters': 'sRGB' }, parent)
  const offset = (dx: number, result: string) =>
    create('feOffset', { in: 'SourceGraphic', dx, result }, filter)
  const blend = (a: string, b: string, mode: string, result: string) =>
    create('feBlend', { in: a, in2: b, mode, result }, filter)
  const keep = (input: string, red: number, green: number, blue: number, result: string) => {
    const values = `${red} 0 0 0 0  0 ${green} 0 0 0  0 0 ${blue} 0 0  0 0 0 0 1`
    create('feColorMatrix', { in: input, values, result }, filter)
  }
  offset(moved - split, 'kiri')
  offset(moved + split, 'kanan')
  blend('kiri', 'kanan', 'darken', 'irisan')
  blend('kiri', 'kanan', 'lighten', 'gabungan')
  keep('irisan', 1, 0, 0, 'merah')
  keep('kiri', 0, 1, 0, 'hijau')
  keep('gabungan', 0, 0, 1, 'biru')
  blend('merah', 'hijau', 'lighten', 'sebagian')
  blend('sebagian', 'biru', 'lighten', 'akhir')
}

/** Lapisan kosong di atas halaman, lengkap dengan saringannya. */
function createLayer() {
  const layer = document.createElement('div')
  layer.className = 'gangguan'
  layer.ariaHidden = 'true'
  const svg = create('svg', { width: 0, height: 0 }, layer)
  SHIFTS.forEach((shift, index) => createFilter(`gangguan-${index}`, shift, svg))
  document.body.append(layer)
  return layer
}

/** Lapisan yang membalik terang dan gelap di belakangnya. */
function addSwap(layer: HTMLElement) {
  const swap = document.createElement('i')
  swap.className = 'gangguan-tukar'
  layer.append(swap)
  return swap
}

function addLine(layer: HTMLElement, strength: number) {
  const line = document.createElement('i')
  const index = Math.min(SHIFTS.length - 1, Math.floor(strength * SHIFTS.length))
  line.className = 'gangguan-garis'
  line.style.setProperty('backdrop-filter', `url(#gangguan-${index})`)
  layer.append(line)
  return line
}

/**
 * Mengisi lapisannya dengan garis tipis dan tebal serta serpih warna. Seluruh geraknya dijadwalkan di depan dan
 * hanya memakai transform dan opacity, jadi dijalankan kartu grafis dan tidak ikut berhenti saat
 * peramban sibuk menghitung tema barunya.
 */
function scatter(layer: HTMLElement, next: () => number) {
  const [width, height] = [innerWidth, innerHeight]
  /** Muncul di sekitar `at` (0 sampai 1), melompat-lompat di dekat situ, lalu hilang. */
  function flicker(element: HTMLElement, at: number, life: number, x: () => number) {
    const y = next() * height
    const hops = Math.max(2, Math.round(life / HOP))
    const frames = Array.from({ length: hops + 1 }, () => ({
      transform: `translate3d(${x().toFixed(0)}px, ${(y + (next() - 0.5) * 70).toFixed(0)}px, 0)`,
      opacity: 1,
      easing: 'steps(1)',
    }))
    element.animate(frames, { delay: at * TOTAL, duration: life })
  }

  for (let index = 0; index < LINES; index++) {
    // Paling ramai dan paling kuat di sekitar sepertiga jalan, lalu makin lemah.
    const at = ((next() + next()) / 2) * 0.78
    const strength = (1 - clamp(Math.abs(at - 0.3) / 0.5)) * (0.45 + 0.55 * next())
    const line = addLine(layer, strength)
    line.style.height = `${thickness(next).toFixed(0)}px`
    flicker(line, at, 120 + next() * 220, () => 0)
  }
  for (let index = 0; index < CHIPS; index++) {
    const chip = document.createElement('i')
    chip.className = 'gangguan-serpih'
    chip.style.width = `${(10 + next() ** 2 * 150).toFixed(0)}px`
    chip.style.height = `${Math.max(1, thickness(next) / 5).toFixed(0)}px`
    layer.append(chip)
    flicker(chip, next() * 0.8, 90 + next() * 200, () => next() * width)
  }
}

let warm = false

/**
 * Menyiapkan saringannya di kartu grafis saat tombolnya didekati, supaya pemakaian pertamanya tidak
 * tersendat. Cukup dua garis setinggi satu piksel selama beberapa frame.
 */
export function warmGlitch() {
  if (warm || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  warm = true
  const layer = createLayer()
  layer.classList.replace('gangguan', 'gangguan-pemanas')
  for (const line of [addLine(layer, 0), addSwap(layer)]) line.style.height = '1px'
  setTimeout(() => layer.remove(), 120)
}

/** Teks dan garis yang warnanya memudar pelan langsung memakai warna barunya. */
function finishColors() {
  for (const move of document.getAnimations())
    if (move instanceof CSSTransition && move.transitionProperty.includes('color')) move.finish()
}

const wait = (milliseconds: number) => new Promise((done) => setTimeout(done, milliseconds))

/**
 * Menjalankan `change` (mengganti tema) di balik gangguan sinyal. Lapisan penukar membalik terang
 * gelap di belakangnya, dan hasilnya hampir sama dengan tema seberangnya. Mula-mula yang dibalik
 * adalah baris yang sudah tersapu. Di tengah jalan tema aslinya diganti, dan di frame yang sama yang
 * dibalik menjadi sisanya. Jadi gambar tidak pernah tampil negatif seluruhnya, dan di akhir tidak
 * ada yang melompat.
 */
export async function glitchTo(change: () => void) {
  warm = true
  const next = random(Math.floor(performance.now()) + 1)
  const wake = restFarSections()
  const layer = createLayer()
  const swap = addSwap(layer)
  scatter(layer, next)

  const [width, height] = [layer.clientWidth, layer.clientHeight]
  const rows = rowsOf(height, next)
  function sweep(from: number, to: number, rest: boolean) {
    const steps = Array.from({ length: 13 }, (_, index) => from + ((to - from) * index) / 12)
    const clipPath = steps.map((step) => maskAt(rows, step, width, height, rest))
    const duration = SWEEP * (to - from)
    const { finished } = swap.animate({ clipPath }, { duration, fill: 'both' })
    return Promise.race([finished, wait(duration + 300)])
  }
  await sweep(0, TRADE, false)
  change()
  finishColors()
  await sweep(TRADE, 1, true)
  swap.remove()
  await wait(SETTLE)
  layer.remove()
  wake()
}
