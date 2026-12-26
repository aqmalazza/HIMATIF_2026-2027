import { useEffect, useState } from 'react'

/**
 * Waktu sekarang, dibulatkan ke bawah ke kelipatan `step` milidetik, jadi tampilan hanya disusun
 * ulang saat angkanya berubah. Mulai dari waktu server supaya isinya sama saat halaman dibuka.
 */
export function useNow(initial: number, step: number) {
  const [now, setNow] = useState(initial)

  useEffect(() => {
    const read = () => setNow(Math.floor(Date.now() / step) * step)
    const first = setTimeout(read)
    const timer = setInterval(read, 1000)
    // Penghitung diperlambat peramban di tab yang tertutup, jadi dibaca lagi saat tabnya dibuka.
    document.addEventListener('visibilitychange', read)
    return () => {
      clearTimeout(first)
      clearInterval(timer)
      document.removeEventListener('visibilitychange', read)
    }
  }, [step])

  return now
}
