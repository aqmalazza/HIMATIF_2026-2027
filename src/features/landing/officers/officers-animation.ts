import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { markEntering } from '@/components/motion/enter'
import { growLines } from './growing-lines'

/** Jarak giliran antarkartu di satu baris, dalam persen tinggi layar. */
const TURN = 6

/** Urutan sebuah kartu di barisnya, dihitung dari kiri. */
const columnOf = (place: Element) => {
  const { left, top } = place.getBoundingClientRect()
  const row = [...(place.closest('ul')?.querySelectorAll('[data-kartu], [data-staf]') ?? [])]
  return row.filter((other) => {
    const box = other.getBoundingClientRect()
    return Math.abs(box.top - top) < 4 && box.left < left - 4
  }).length
}

/** Judul muncul huruf demi huruf dari buram, dan kartu pemimpin bangkit dari posisi rebah. */
export function animateOfficers() {
  const section = document.getElementById('pengurus')
  if (!section) return
  const all = (selector: string) => section.querySelectorAll<HTMLElement>(selector)
  const title = section.querySelector('h2')

  gsap
    .timeline({ scrollTrigger: { trigger: title, start: 'top 82%', once: true } })
    .from(all('[data-huruf-judul]'), {
      opacity: 0,
      filter: 'blur(14px)',
      duration: 0.7,
      ease: 'power2.out',
      stagger: { amount: 0.7, from: 'random' },
      clearProps: 'opacity,filter',
    })
    .from(
      all('[data-keterangan] > p'),
      { opacity: 0, y: 16, duration: 0.6, stagger: 0.1, clearProps: 'opacity,transform' },
      0.45,
    )

  // Letak semua kartu dibaca sekaligus sebelum ada yang digerakkan.
  const places = [...all('[data-kartu]')].map((place) => ({ place, column: columnOf(place) }))
  for (const { place, column } of places)
    gsap.fromTo(
      place.firstElementChild,
      { rotateX: -78, y: 70, opacity: 0 },
      {
        rotateX: 0,
        y: 0,
        opacity: 1,
        ease: 'power1.out',
        scrollTrigger: {
          trigger: place,
          start: `top ${98 - column * TURN}%`,
          end: `top ${62 - column * TURN}%`,
          scrub: 0.4,
        },
      },
    )
}

/** Garis pohon merambat dari atas ke bawah, lalu staf bermunculan di ujung rantingnya. */
export function animateTree() {
  const section = document.getElementById('pengurus')
  if (!section) return
  const all = (selector: string) => section.querySelectorAll<HTMLElement>(selector)
  const staff = [...all('[data-staf]')].map((place) => ({ place, column: columnOf(place) }))
  growLines(section, [...all('[data-jalur]')])

  // Staf dan judul departement digerakkan CSS begitu ditandai masuk layar (officers.css).
  for (const { place, column } of staff) place.style.setProperty('--kolom', String(column))
  ScrollTrigger.create({
    trigger: section,
    onToggle: ({ isActive }) => section.toggleAttribute('data-hidup', isActive),
  })
  return markEntering(all('[data-staf], [data-samping]'))
}
