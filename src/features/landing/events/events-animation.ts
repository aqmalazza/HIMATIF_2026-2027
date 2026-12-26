import { markEntering } from '@/components/motion/enter'

/**
 * Kalender menyala dari hari ini ke segala arah, lalu daftar kegiatannya naik satu per satu.
 * Geraknya diatur events.css. Tanggalnya puluhan, jadi di sini hanya dihitung gilirannya.
 */
export function animateEvents() {
  const section = document.getElementById('kegiatan')
  const month = section?.querySelector('.kalender tbody')
  if (!section || !month) return

  const days = [...month.querySelectorAll<HTMLElement>('[data-hari]')]
  const today = days.findIndex((day) => day.ariaCurrent === 'date')
  const [row, column] = [Math.floor(today / 7), today % 7]
  days.forEach((day, index) => {
    const steps = Math.hypot((index % 7) - column, Math.floor(index / 7) - row)
    day.style.setProperty('--jarak', steps.toFixed(2))
  })

  const stops = [
    markEntering(section.querySelectorAll('[data-agenda], .agenda-baris'), 15),
    markEntering([month], 28),
  ]
  return () => stops.forEach((stop) => stop())
}
