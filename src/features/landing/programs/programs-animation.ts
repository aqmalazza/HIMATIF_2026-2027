import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { clamp } from '@/components/motion/math'

/** Sama dengan syarat di programs.css. Di layar yang pendek, programnya tampil sebagai kisi biasa. */
const TALL = '(height >= 32rem)'

/**
 * Kemajuan kartu (0 sampai 1) saat sisi kirinya bergeser dari `from` ke `to`, dalam bagian lebar
 * layar: 0 di tepi kiri, 1 di tepi kanan. Cepat di awal, lalu melambat.
 */
export const openness = (left: number, from: number, to: number) =>
  1 - (1 - clamp((from - left) / (from - to))) ** 2

/**
 * Sejauh apa jalurnya bergeser setelah digulir `scrolled` piksel. Kartunya habis dalam `length`
 * piksel gulir. Setelah itu section berikutnya masuk selebar layar dalam `entry` piksel.
 */
export function slideAt(
  scrolled: number,
  { distance, length, width, entry }: Record<'distance' | 'length' | 'width' | 'entry', number>,
) {
  const entered = entry ? clamp((scrolled - length) / entry) : 0
  return { moved: clamp(scrolled / length) * distance + entered * width, entered }
}

/**
 * Menggeser jalur program mengikuti gulir, dan membuka gambarnya dari garis tipis di tengah. Di
 * ujungnya, section Kegiatan ikut bergeser masuk dari kanan.
 */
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

  const next = section.nextElementSibling?.querySelector<HTMLElement>('.kegiatan-layar')

  gsap.matchMedia().add(TALL, () => {
    const size = { distance: 0, length: 1, width: 1, entry: 0 }
    let places: number[] = []

    function measure() {
      size.width = screen!.clientWidth
      size.distance = track!.scrollWidth - size.width
      // Panjang gulir masuknya adalah sisa tinggi section Kegiatan di bawah isinya.
      size.entry = next ? next.parentElement!.offsetHeight - next.offsetHeight : 0
      size.length = Math.max(1, section!.offsetHeight - screen!.offsetHeight - size.entry)
      places = cards.map(({ card }) => card.offsetLeft)
    }

    /** Programnya bisa banyak, jadi satu pemicu mengatur semua kartu sekaligus. */
    function show(progress: number) {
      const { moved, entered } = slideAt(progress * (size.length + size.entry), size)
      track!.style.transform = `translate3d(${(-moved).toFixed(1)}px, 0, 0)`
      next?.style.setProperty('--sisa', (1 - entered).toFixed(4))
      // Di tema gelap, section Kegiatan datang terang dan menggelap begitu menutup layar.
      if (next && entered > 0.97) delete next.dataset.tema
      else if (next) next.dataset.tema = 'cerah'
      cards.forEach(({ image, text }, index) => {
        const left = (places[index]! - moved) / size.width
        const shown = openness(left, 0.96, 0.62)
        image.style.setProperty('--buka', String(+openness(left, 1.04, 0.58).toFixed(3)))
        text.style.opacity = shown.toFixed(3)
        text.style.translate = `0 ${((1 - shown) * 70).toFixed(1)}px`
      })
    }

    /** Tautan di ujung jalur dibawa ke layar selama dipilih dengan tombol Tab. */
    function showEnd() {
      if (track!.querySelector(':focus-visible'))
        window.scrollTo({ top: trigger.end - size.entry, behavior: 'instant' })
    }

    /** Yang dipilih dengan tombol Tab di section Kegiatan menunggu section-nya selesai masuk. */
    function showNext({ target }: FocusEvent) {
      const chosen = target as Element
      if (!chosen.matches(':focus-visible') || window.scrollY >= trigger.end - 1) return
      window.scrollTo({ top: trigger.end, behavior: 'instant' })
      chosen.scrollIntoView({ block: 'nearest', behavior: 'instant' })
    }

    measure()
    const trigger = ScrollTrigger.create({
      trigger: section,
      start: 'top top',
      end: 'bottom bottom',
      onRefreshInit: measure,
      onRefresh: ({ progress }) => show(progress),
      onUpdate: ({ progress }) => show(progress),
    })
    show(trigger.progress)
    // Tautannya bisa saja sudah dipilih sebelum jalurnya siap digeser.
    showEnd()

    track.addEventListener('focusin', showEnd)
    next?.addEventListener('focusin', showNext)
    return () => {
      track.removeEventListener('focusin', showEnd)
      next?.removeEventListener('focusin', showNext)
      track.style.removeProperty('transform')
      next?.style.removeProperty('--sisa')
      delete next?.dataset.tema
      for (const { image, text } of cards) {
        image.style.removeProperty('--buka')
        text.style.removeProperty('opacity')
        text.style.removeProperty('translate')
      }
    }
  })
}
