import gsap from 'gsap'

/** Teks berjalan ditutup bilah satu per satu dari bawah saat digulir. Lajunya diatur di CSS. */
export function animateMarquee() {
  gsap.to('[data-bilah] > span', {
    scaleY: 1.02,
    ease: 'none',
    stagger: { each: 0.12, from: 'end' },
    scrollTrigger: {
      trigger: '[data-akhir-panggung]',
      start: 'center 42%',
      end: 'bottom 38%',
      scrub: true,
    },
  })
}
