import gsap from 'gsap'

/** Gambar tiap karya tersingkap dari kiri, dan lembarnya mundur saat ditutupi karya berikutnya. */
export function animateProjects() {
  const places = [...document.querySelectorAll<HTMLElement>('[data-karya]')]
  places.forEach((place, index) => {
    const sheet = place.firstElementChild
    gsap.fromTo(
      sheet,
      { '--buka': 0 },
      {
        '--buka': 1,
        ease: 'power1.inOut',
        scrollTrigger: { trigger: place, start: 'top 85%', end: 'top 25%', scrub: 0.4 },
      },
    )
    const next = places[index + 1]
    if (!next) return
    gsap.fromTo(
      sheet,
      { '--susut': 0 },
      {
        '--susut': 1,
        ease: 'none',
        scrollTrigger: { trigger: next, start: 'top bottom', end: 'top 12%', scrub: true },
      },
    )
  })
}
