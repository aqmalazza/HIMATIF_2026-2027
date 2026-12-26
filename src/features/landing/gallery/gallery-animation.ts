import gsap from 'gsap'

/**
 * Menggerakkan galeri foto mengikuti gulir. Waktunya dalam bagian dari panjang galeri: 0 saat foto
 * utama baru memenuhi layar, 1 saat galeri mulai meninggalkan layar.
 */
export function animateGallery() {
  const section = document.querySelector('[data-galeri]')
  const screen = document.querySelector('[data-galeri-layar]')
  const [first, second] = document.querySelectorAll('[data-kalimat]')
  if (!section || !screen || !first || !second) return

  // Kartu foto membesar sampai seluas layar selama naik dari bawah teks berjalan.
  gsap.fromTo(
    screen,
    { '--tutup': 1 },
    {
      '--tutup': 0,
      ease: 'sine.out',
      scrollTrigger: { trigger: section, start: 'top 95%', end: 'top top', scrub: true },
    },
  )

  gsap
    .timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: section, start: 'top top', end: 'bottom bottom', scrub: true },
    })
    .fromTo(screen, { '--redup': 0.12 }, { '--redup': 0.5, duration: 0.12 }, 0)
    .fromTo(first, { '--tulis': 0 }, { '--tulis': 1, duration: 0.16 }, 0.02)
    .fromTo(screen, { '--mundur': 0 }, { '--mundur': 1, duration: 0.78, ease: 'sine.inOut' }, 0.1)
    .fromTo(first, { '--hapus': 0 }, { '--hapus': 1, duration: 0.12 }, 0.32)
    .fromTo(second, { '--tulis': 0 }, { '--tulis': 1, duration: 0.14 }, 0.44)
    .fromTo(second, { '--hapus': 0 }, { '--hapus': 1, duration: 0.12 }, 0.7)
    .to(screen, { '--redup': 0, duration: 0.16 }, 0.74)
    .fromTo(screen, { '--larut': 0 }, { '--larut': 1, duration: 0.2 }, 0.8)
}
