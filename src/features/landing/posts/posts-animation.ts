import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { clamp, smooth } from '@/components/motion/math'
import {
  arrival,
  flightAt,
  openness,
  pathAt,
  splitting,
  travelled,
  wrapped,
  type Shape,
} from './ribbon'
import { createSheet } from './sheet'

/** Sama dengan syarat di posts.css. */
const TALL = '(height >= 32rem)'
/** Banyaknya kartu di pita, dan irisan tiap kartu. */
const CARDS = 14
const SLICES = 5
const STEP = (Math.PI * 2) / CARDS
/** Bagian jarak antarkartu yang dibiarkan kosong. */
const GAP = 0.06
/** Kecepatan putar cincin selama belum digulir, dalam radian per detik. */
const IDLE = 0.2

function runStage(track: HTMLElement, stage: HTMLElement) {
  const layer = stage.querySelector<HTMLElement>('[data-pita]')!
  const grid = stage.querySelector<HTMLElement>('[data-kisi]')!
  const title = stage.querySelector('h2')!
  const caption = stage.querySelector<HTMLElement>('[data-takarir]')!
  const cards = [...grid.children] as HTMLElement[]
  const images = cards.map((card) => card.querySelector('.berita-gambar')!.firstElementChild!)
  const band = Array.from({ length: CARDS }, (_, index) => ({
    sheet: createSheet(layer, images[index % images.length]!, SLICES),
    /** Putaran penuh yang dibuang, dikunci saat pitanya mulai terurai. */
    turns: 0,
  }))
  const flights = cards.map((card, index) => ({
    card,
    sheet: createSheet(layer, images[index]!, SLICES, true),
    x: 0,
    y: 0,
    width: 1,
    height: 1,
    side: 0,
    from: -1,
  }))
  const shape: Shape = { radius: 1, slope: 0, rise: 0 }
  const size = { width: 1, height: 1 }
  let [eye, progress, spin] = [1, 0, 0]

  function measure() {
    size.width = stage.clientWidth
    size.height = stage.clientHeight
    // Di layar tegak, cincinnya sengaja lebih lebar dari layar.
    const upright = size.height > size.width
    const span = upright ? size.width * 1.75 : Math.min(size.width, size.height * 2)
    eye = Math.round(span * 0.8)
    Object.assign(shape, {
      radius: span * 0.375,
      slope: upright ? 0.4 : 0.24,
      rise: upright ? 0.1 : 0.045,
    })
    const width = shape.radius * STEP * (1 - GAP)
    for (const { sheet } of band) sheet.resize(width, width * 0.66)

    const center = [size.width / 2, layer.offsetTop]
    for (const flight of flights) {
      const { offsetLeft, offsetTop, offsetWidth, offsetHeight } = flight.card
      flight.x = grid.offsetLeft + offsetLeft + offsetWidth / 2 - center[0]!
      flight.y = grid.offsetTop + offsetTop + offsetHeight / 2 - center[1]!
      flight.width = offsetWidth
      flight.height = offsetHeight
      // Baris pertama datang dari atas, yang lain dari bawah.
      flight.from = offsetTop < 4 && grid.offsetHeight > offsetHeight * 1.5 ? -1 : 1
      flight.side = Math.abs(flight.x) < offsetWidth / 4 ? 0 : Math.sign(flight.x)
      flight.sheet.resize(offsetWidth, offsetHeight)
    }
  }

  function draw() {
    const open = openness(progress)
    spin += (gsap.ticker.deltaRatio() / 60) * IDLE * (1 - open)
    const moved = spin + travelled(progress)
    title.style.setProperty('--belah', splitting(progress).toFixed(4))
    const readable = smooth(0.1, 0.18, progress) * (1 - smooth(0.32, 0.4, progress))
    caption.style.opacity = readable.toFixed(3)

    band.forEach((item, index) => {
      const angle = index * STEP + moved
      if (!open) item.turns = angle - wrapped(angle)
      const start = angle - item.turns
      const points = Array.from({ length: SLICES + 1 }, (_, at) =>
        pathAt(start + (at / SLICES) * STEP * (1 - GAP), open, shape),
      )
      // Sudah lewat di kanan atau di atas layar.
      const [x, y, z] = points[0]!
      const scale = eye / (eye - z)
      if (open === 1 && (x * scale > size.width * 0.6 || y * scale < -size.height * 0.75))
        item.sheet.hide()
      else item.sheet.show(points, eye)
    })

    flights.forEach((flight, index) => {
      const arrived = arrival(progress, index)
      flight.card.toggleAttribute('data-tiba', arrived === 1)
      if (arrived <= 0 || arrived === 1) return flight.sheet.hide()
      const { points, up } = flightAt({ ...flight, stage: size }, arrived, SLICES)
      flight.sheet.show(points, eye, up)
    })
  }

  // Bilah penutupnya menebal selama lanjutannya naik menutupi panggung.
  const rest = track.nextElementSibling as HTMLElement | null
  const cover = () => {
    if (!rest) return
    const top = rest.getBoundingClientRect().top / innerHeight
    rest.style.setProperty('--tutup', clamp((1 - top) / 0.85).toFixed(3))
  }

  const trigger = ScrollTrigger.create({
    trigger: track,
    start: 'top top',
    // Layar terakhirnya dipakai lanjutannya untuk naik menutupi panggung.
    end: 'bottom 200%',
    onRefresh(self) {
      measure()
      progress = self.progress
      draw()
      cover()
    },
    onUpdate: (self) => (progress = self.progress),
  })
  measure()
  stage.toggleAttribute('data-hidup', true)
  draw()

  // Hanya dihitung selama panggungnya terlihat.
  const step = () => {
    draw()
    cover()
  }
  const watcher = new IntersectionObserver(([entry]) => {
    gsap.ticker.remove(step)
    if (entry!.isIntersecting) gsap.ticker.add(step)
  })
  watcher.observe(stage)

  // Tautan yang dipilih dengan tombol Tab selalu tampil di susunan akhirnya.
  const showGrid = ({ target }: FocusEvent) => {
    if ((target as Element).matches(':focus-visible'))
      window.scrollTo({ top: trigger.end, behavior: 'instant' })
  }
  grid.addEventListener('focusin', showGrid)

  return () => {
    watcher.disconnect()
    gsap.ticker.remove(step)
    grid.removeEventListener('focusin', showGrid)
    stage.removeAttribute('data-hidup')
    title.style.removeProperty('--belah')
    caption.style.removeProperty('opacity')
    rest?.style.removeProperty('--tutup')
    for (const { sheet } of [...band, ...flights]) sheet.remove()
    for (const card of cards) card.removeAttribute('data-tiba')
  }
}

/**
 * Pita berita berputar sebagai cincin, lalu terurai ke kanan atas selama judulnya terbelah. Setelah
 * itu kartunya datang satu per satu dari tepi layar dan menyusun kisi.
 */
export function animatePosts() {
  const track = document.querySelector<HTMLElement>('[data-berita]')
  const stage = track?.firstElementChild as HTMLElement | null | undefined
  if (!track || !stage) return
  gsap.matchMedia().add(TALL, () => runStage(track, stage))

  gsap.from('.berita-arsip > ul > li', {
    opacity: 0,
    y: 40,
    duration: 0.7,
    ease: 'power3.out',
    stagger: 0.1,
    clearProps: 'opacity,transform',
    scrollTrigger: { trigger: '.berita-arsip', start: 'top 80%', once: true },
  })
}
