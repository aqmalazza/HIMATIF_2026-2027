import gsap from 'gsap'

// Gerakan awal tiap jenis. Akhirnya selalu tampilan normal dari CSS.
const moves = {
  /** Muncul dari bawah, bergantian. */
  naik: { y: 40, opacity: 0, stagger: 0.12 },
  /** Dari kecil ke besar, seperti bilah logo: rancang, uji, rilis. */
  membesar: { scale: 0.85, y: 24, opacity: 0, stagger: 0.18 },
  /** Bergeser dari samping. */
  samping: { x: -48, opacity: 0, stagger: 0.12 },
} satisfies Record<string, gsap.TweenVars>

export type Move = keyof typeof moves

function reveal(element: HTMLElement) {
  // Yang sudah terlihat saat animasi siap dibiarkan, supaya tidak berkedip.
  if (element.getBoundingClientRect().top < window.innerHeight) return
  gsap.from(element.querySelectorAll(element.dataset.sasaran!), {
    ...moves[element.dataset.gerak as Move],
    duration: 0.7,
    ease: 'power3.out',
    clearProps: 'transform,opacity',
    scrollTrigger: { trigger: element, start: 'top 85%', once: true },
  })
}

/** Menggerakkan isi setiap `<Reveal>` sekali, saat masuk layar. */
export function animateReveals() {
  document.querySelectorAll<HTMLElement>('[data-gerak]').forEach(reveal)
}
