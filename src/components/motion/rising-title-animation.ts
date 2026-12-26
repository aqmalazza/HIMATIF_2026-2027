import gsap from 'gsap'

/** Menaikkan setiap `<RisingTitle>` sekali, saat masuk layar. */
export function animateRisingTitles() {
  for (const title of document.querySelectorAll('[data-judul-naik]'))
    gsap.from(title.querySelectorAll(':scope > span > span'), {
      yPercent: 118,
      rotate: 4,
      transformOrigin: '0% 100%',
      duration: 1.1,
      ease: 'power4.out',
      stagger: 0.09,
      clearProps: 'transform',
      scrollTrigger: { trigger: title, start: 'top 85%', once: true },
    })
}
