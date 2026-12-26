import gsap from 'gsap'
import { clamp } from '@/components/motion/math'
import { twoDigits } from '../format'

/** Sama dengan syarat di programs.css. Di layar yang pendek, programnya tampil sebagai kisi biasa. */
const TALL = '(height >= 32rem)'

/**
 * Kemajuan kartu (0 sampai 1) saat sisi kirinya bergeser dari `from` ke `to`, dalam bagian lebar
 * layar: 0 di tepi kiri, 1 di tepi kanan. Cepat di awal, lalu melambat.
 */
export const openness = (left: number, from: number, to: number) =>
  1 - (1 - clamp((from - left) / (from - to))) ** 2

/** Menggeser jalur program mengikuti gulir, dan membuka gambarnya dari garis tipis di tengah. */
export function animatePrograms() {
  const section = document.getElementById('program-kerja')
  const screen = section?.querySelector<HTMLElement>('[data-layar]')
  const track = section?.querySelector<HTMLElement>('[data-jalur]')
  if (!section || !screen || !track) return
  const cards = [...section.querySelectorAll<HTMLElement>('[data-program]')].map((card) => ({
    card,
    image: card.querySelector<HTMLElement>('.program-gambar')!,
    text: card.querySelector<HTMLElement>('[data-teks]')!,
  }))

  gsap.matchMedia().add(TALL, () => {
    const bar = section.querySelector<HTMLElement>('.program-maju')!
    const number = section.querySelector('[data-nomor]')!
    let [distance, width, ready] = [0, 0, false]
    let places: number[] = []

    function measure() {
      width = screen!.clientWidth
      distance = track!.scrollWidth - width
      places = cards.map(({ card }) => card.offsetLeft)
    }

    /** Programnya bisa banyak, jadi satu pemicu mengatur semua kartu sekaligus. */
    function show(progress: number) {
      const moved = progress * distance
      bar.style.setProperty('--maju', progress.toFixed(4))
      cards.forEach(({ image, text }, index) => {
        const left = (places[index]! - moved) / width
        const shown = openness(left, 0.96, 0.62)
        image.style.setProperty('--buka', String(+openness(left, 1.04, 0.58).toFixed(3)))
        text.style.opacity = shown.toFixed(3)
        text.style.translate = `0 ${((1 - shown) * 70).toFixed(1)}px`
      })
      // Nomor kartu yang sedang melewati tengah layar.
      const passed = places.filter((place) => place < moved + width / 2).length
      number.textContent = twoDigits(clamp(passed, 1, cards.length))
    }

    /** Tautan di ujung jalur dibawa ke layar selama dipilih dengan tombol Tab. */
    function showEnd(end: number) {
      if (track!.querySelector(':focus-visible')) window.scrollTo({ top: end, behavior: 'instant' })
    }

    measure()
    show(0)
    const slide = gsap.to(track, {
      x: () => -distance,
      ease: 'none',
      scrollTrigger: {
        trigger: section,
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
        invalidateOnRefresh: true,
        onRefreshInit: measure,
        onRefresh({ progress, end }) {
          show(progress)
          // Tautannya bisa saja sudah dipilih sebelum jalurnya siap digeser.
          if (!ready) showEnd(end)
          ready = true
        },
        onUpdate: ({ progress }) => show(progress),
      },
    })

    const follow = () => showEnd(slide.scrollTrigger!.end)
    track.addEventListener('focusin', follow)
    return () => {
      track.removeEventListener('focusin', follow)
      for (const { image, text } of cards) {
        image.style.removeProperty('--buka')
        text.style.removeProperty('opacity')
        text.style.removeProperty('translate')
      }
    }
  })
}
