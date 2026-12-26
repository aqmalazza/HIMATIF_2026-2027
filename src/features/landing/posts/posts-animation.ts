import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { smooth } from '@/components/motion/math'
import { nearestTurn, poseOf, radiusOf, settled } from './ring'

/** Sama dengan syarat di posts.css. */
const TALL = '(height >= 32rem)'
/** Kecepatan putar cincin tanpa digulir, dan tambahan putarannya selama panggung digulir (radian). */
const SPIN = { idle: 0.22, scroll: 3.4 }

type Card = {
  element: HTMLElement
  x: number
  y: number
  /** Putaran penuh yang dibuang, dikunci saat kartunya mulai meninggalkan cincin. */
  turns: number
}

function runStage(track: HTMLElement, ring: HTMLElement) {
  const stage = ring.parentElement!
  const cards: Card[] = [...ring.children].map((element) => ({
    element: element as HTMLElement,
    x: 0,
    y: 0,
    turns: 0,
  }))
  let [radius, size, progress, spin] = [0, 1, 0, 0]

  function measure() {
    const { offsetWidth, offsetHeight } = ring
    for (const card of cards) {
      const { offsetLeft, offsetTop, offsetWidth: width, offsetHeight: height } = card.element
      card.x = offsetWidth / 2 - (offsetLeft + width / 2)
      card.y = offsetHeight / 2 - (offsetTop + height / 2)
    }
    const width = cards[0]!.element.offsetWidth
    size = innerWidth < 768 ? 0.66 : 0.6
    radius = radiusOf(cards.length, width * size)
  }

  function draw() {
    spin += (gsap.ticker.deltaRatio() / 60) * SPIN.idle * (1 - smooth(0.2, 0.5, progress))
    stage.style.setProperty('--belah', smooth(0.1, 0.42, progress).toFixed(4))
    cards.forEach((card, index) => {
      const open = settled(progress, index, cards.length)
      const angle = (index / cards.length) * Math.PI * 2 + spin + progress * SPIN.scroll
      if (!open) card.turns = nearestTurn(angle)
      const own = angle - card.turns
      const { style } = card.element
      style.transform = poseOf({ ...card, angle: own, radius, size, open })
      style.setProperty('--teks', smooth(0.7, 1, open).toFixed(3))
      style.setProperty('--gelap', ((1 - Math.cos(own)) * 0.36 * (1 - open)).toFixed(3))
    })
  }

  const trigger = ScrollTrigger.create({
    trigger: track,
    start: 'top top',
    end: 'bottom bottom',
    onRefresh(self) {
      measure()
      progress = self.progress
      draw()
    },
    onUpdate: (self) => (progress = self.progress),
  })
  measure()
  draw()

  // Hanya dihitung selama panggungnya terlihat.
  const watcher = new IntersectionObserver(([entry]) => {
    gsap.ticker.remove(draw)
    if (entry!.isIntersecting) gsap.ticker.add(draw)
  })
  watcher.observe(stage)

  // Tautan yang dipilih dengan tombol Tab selalu tampil di susunan akhirnya.
  const showGrid = ({ target }: FocusEvent) => {
    if ((target as Element).matches(':focus-visible'))
      window.scrollTo({ top: trigger.end, behavior: 'instant' })
  }
  ring.addEventListener('focusin', showGrid)

  return () => {
    watcher.disconnect()
    gsap.ticker.remove(draw)
    ring.removeEventListener('focusin', showGrid)
    stage.style.removeProperty('--belah')
    for (const { element } of cards) element.removeAttribute('style')
  }
}

/** Cincin berita berputar, judulnya terbelah, lalu kartunya tersusun menjadi kisi. */
export function animatePosts() {
  const track = document.querySelector<HTMLElement>('[data-berita]')
  const ring = track?.querySelector<HTMLElement>('[data-cincin]')
  if (!track || !ring) return
  gsap.matchMedia().add(TALL, () => runStage(track, ring))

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
