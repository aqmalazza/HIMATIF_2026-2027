import { runWhenIdle } from '@/components/motion/idle-queue'

let cancel: (() => void) | undefined

function wake({ style }: HTMLElement) {
  style.removeProperty('content-visibility')
  style.removeProperty('height')
}

/**
 * Mengganti tema berarti menghitung ulang gaya setiap elemen, dan di halaman sepanjang ini layarnya
 * bisa terhenti. Bagian yang di luar layar diistirahatkan dulu dengan ukuran yang sama persis, jadi
 * yang dihitung hanya yang terlihat. Fungsi yang dikembalikan membangunkannya satu per satu di waktu
 * senggang, dari yang terdekat. Jika pengunjung menggulir duluan, tetangganya langsung dibangunkan.
 */
export function restFarSections() {
  // Yang belum sempat bangun dari pergantian sebelumnya ikut dinilai ulang.
  cancel?.()
  const sections = [...document.querySelectorAll<HTMLElement>('main > *, footer')].map(
    (element) => {
      const { top, bottom, height } = element.getBoundingClientRect()
      const distance = height ? Math.max(-bottom, top - innerHeight) : -Infinity
      return { element, height, distance }
    },
  )
  sections.sort((a, b) => a.distance - b.distance)
  const far = sections.filter(({ distance }) => distance > -1)
  for (const { element, height, distance } of sections) {
    if (distance <= -1) wake(element)
    else {
      element.style.height = `${height}px`
      element.style.contentVisibility = 'hidden'
    }
  }
  const neighbours = () => far.slice(0, 4).forEach(({ element }) => wake(element))
  window.addEventListener('scroll', neighbours, { once: true, passive: true })
  return () => {
    window.removeEventListener('scroll', neighbours)
    cancel = runWhenIdle(
      far.map(
        ({ element }) =>
          () =>
            wake(element),
      ),
    )
  }
}
