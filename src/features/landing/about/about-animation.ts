import gsap from 'gsap'

/** Teks Tentang menyala huruf demi huruf, dan garis di bawahnya memanjang, mengikuti gulir. */
export function animateAbout() {
  gsap.fromTo(
    '[data-menyala]',
    { '--baca': 0 },
    {
      '--baca': 1,
      ease: 'none',
      scrollTrigger: { trigger: '[data-menyala]', start: 'top 85%', end: 'bottom 45%', scrub: 0.4 },
    },
  )
  gsap.fromTo(
    '[data-garis]',
    { '--panjang': 0 },
    {
      '--panjang': 1,
      ease: 'none',
      scrollTrigger: { trigger: '[data-garis]', start: 'top 95%', end: 'top 50%', scrub: 0.4 },
    },
  )
}
