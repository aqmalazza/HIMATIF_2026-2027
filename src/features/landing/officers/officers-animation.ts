import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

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

/**
 * Judul muncul huruf demi huruf dari buram. Setelah itu pohonnya tumbuh dari atas ke bawah: kartu
 * bangkit dari posisi rebah, garisnya merambat, lalu staf bermunculan di ujung rantingnya.
 */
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
  const staff = [...all('[data-staf]')].map((place) => ({ place, column: columnOf(place) }))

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

  for (const line of all('[data-jalur]'))
    gsap.fromTo(
      line,
      { '--tumbuh': 0 },
      {
        '--tumbuh': 1,
        ease: 'none',
        scrollTrigger: { trigger: line, start: 'top 88%', end: 'bottom 62%', scrub: 0.3 },
      },
    )

  for (const { place, column } of staff)
    gsap.from(place, {
      opacity: 0,
      y: 28,
      clipPath: 'inset(0% 0% 100% 0%)',
      duration: 0.75,
      delay: column * 0.09,
      ease: 'power3.out',
      clearProps: 'opacity,transform,clipPath',
      scrollTrigger: { trigger: place, start: 'top 90%', once: true },
    })

  for (const side of all('[data-samping]'))
    gsap.from(side, {
      opacity: 0,
      y: 40,
      duration: 0.8,
      ease: 'power3.out',
      clearProps: 'opacity,transform',
      scrollTrigger: { trigger: side, start: 'top 88%', once: true },
    })

  for (const digit of all('[data-angka]'))
    gsap.from(digit, {
      translate: '0 0em',
      duration: 1.3,
      ease: 'power3.inOut',
      scrollTrigger: { trigger: digit, start: 'top 96%', once: true },
    })

  ScrollTrigger.create({
    trigger: section,
    onToggle: ({ isActive }) => section.toggleAttribute('data-hidup', isActive),
  })
}
