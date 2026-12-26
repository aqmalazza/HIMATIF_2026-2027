import gsap from 'gsap'

/** Menaikkan setiap `<RisingTitle>` sekali, saat masuk layar dari bawah maupun dari samping. */
export function animateRisingTitles() {
  const rises = new Map<Element, gsap.core.Tween>()
  for (const title of document.querySelectorAll('[data-judul-naik]'))
    rises.set(
      title,
      gsap.from(title.querySelectorAll(':scope > span > span'), {
        yPercent: 118,
        rotate: 4,
        transformOrigin: '0% 100%',
        duration: 1.1,
        ease: 'power4.out',
        stagger: 0.09,
        clearProps: 'transform',
        paused: true,
      }),
    )
  const observer = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue
        rises.get(target)!.play()
        observer.unobserve(target)
      }
    },
    // Yang sudah terlewati di atas layar ikut dinaikkan.
    { rootMargin: '99999px -30% -15% 0px' },
  )
  for (const title of rises.keys()) observer.observe(title)
  return () => observer.disconnect()
}
