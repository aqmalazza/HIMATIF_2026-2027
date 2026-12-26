import gsap from 'gsap'
import { approach, clamp, smooth } from '@/components/motion/math'

/** Sejauh apa garisnya tersibak, dalam bagian lebar layar, dan setinggi apa pengaruh kursornya. */
const PUSH = 0.09
const REACH = 0.16
/** Cepat lambatnya garis kembali ke tempatnya. */
const RETURN = 3.2

/** Kata raksasa di footer merapat dari dua sisi saat muncul, lalu tersibak saat dilewati kursor. */
export function animateFooter() {
  const word = document.querySelector<HTMLElement>('[data-kata-garis]')
  if (!word) return
  const stripes = [...word.children].map((element) => ({
    element: element as HTMLElement,
    offset: 0,
  }))
  let [pointerX, pointerY, push] = [0, 0, 0]

  function step() {
    const seconds = Math.min(0.05, gsap.ticker.deltaRatio() / 60)
    const { top, height } = word!.getBoundingClientRect()
    // 1 saat kata itu baru mengintip di tepi bawah, 0 saat hampir seluruhnya terlihat.
    const apart = 1 - smooth(0, 0.85, (innerHeight - top) / Math.max(1, height))
    push *= 1 - approach(seconds, 5)
    stripes.forEach((stripe, index) => {
      const middle = top + ((index + 0.5) / stripes.length) * height
      const near = Math.exp(-(((pointerY - middle) / (height * REACH)) ** 2))
      stripe.offset += push * near * seconds * 9
      stripe.offset += -stripe.offset * approach(seconds, RETURN)
      const entrance = apart * (index % 2 ? 1 : -1) * innerWidth * (0.12 + (index % 5) * 0.07)
      stripe.element.style.setProperty('--geser', (stripe.offset + entrance).toFixed(1))
    })
  }

  // Dorongannya searah dan sekuat gerak kursor.
  const move = ({ clientX, clientY }: PointerEvent) => {
    const limit = innerWidth * PUSH
    push = clamp(push + (clientX - pointerX) * 2.4, -limit, limit)
    pointerX = clientX
    pointerY = clientY
  }
  const enter = ({ clientX }: PointerEvent) => (pointerX = clientX)
  word.addEventListener('pointerenter', enter)
  word.addEventListener('pointermove', move)

  const watcher = new IntersectionObserver(([entry]) => {
    gsap.ticker.remove(step)
    if (entry!.isIntersecting) gsap.ticker.add(step)
  })
  watcher.observe(word)

  return () => {
    watcher.disconnect()
    gsap.ticker.remove(step)
    word.removeEventListener('pointerenter', enter)
    word.removeEventListener('pointermove', move)
    for (const { element } of stripes) element.style.removeProperty('--geser')
  }
}
