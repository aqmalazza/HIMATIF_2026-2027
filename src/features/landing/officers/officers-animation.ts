import gsap from 'gsap'

/** Jarak giliran antarkartu di satu baris, dalam persen tinggi layar. */
const TURN = 7

/** Judul muncul huruf demi huruf dari buram, lalu tiap kartu bangkit dari posisi rebah. */
export function animateOfficers() {
  const section = document.getElementById('pengurus')
  if (!section) return
  const title = section.querySelector('h2')

  gsap
    .timeline({ scrollTrigger: { trigger: title, start: 'top 82%', once: true } })
    .from(section.querySelectorAll('[data-huruf-judul]'), {
      opacity: 0,
      filter: 'blur(14px)',
      duration: 0.7,
      ease: 'power2.out',
      stagger: { amount: 0.7, from: 'random' },
      clearProps: 'opacity,filter',
    })
    .from(
      section.querySelectorAll('[data-keterangan] > p'),
      { opacity: 0, y: 16, duration: 0.6, stagger: 0.1, clearProps: 'opacity,transform' },
      0.45,
    )

  for (const place of section.querySelectorAll<HTMLElement>('[data-kartu]')) {
    const card = place.firstElementChild!
    // Kartu yang sebaris bangkit bergiliran dari kiri ke kanan.
    const column = [...place.parentElement!.children].filter(
      (other) =>
        (other as HTMLElement).offsetTop === place.offsetTop &&
        (other as HTMLElement).offsetLeft < place.offsetLeft,
    ).length
    gsap.fromTo(
      card,
      { rotateX: -78, y: 70, opacity: 0 },
      {
        rotateX: 0,
        y: 0,
        opacity: 1,
        ease: 'power1.out',
        scrollTrigger: {
          trigger: place,
          start: `top ${98 - column * TURN}%`,
          end: `top ${62 - column * TURN}%`,
          scrub: 0.4,
        },
      },
    )
  }
  for (const digit of section.querySelectorAll('[data-angka]'))
    gsap.from(digit, {
      translate: '0 0em',
      duration: 1.3,
      ease: 'power3.inOut',
      scrollTrigger: { trigger: digit, start: 'top 96%', once: true },
    })
}
