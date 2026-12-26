import { clamp, random } from '@/components/motion/math'

/** Seberapa cepat benda terlempar dan kembali, dan seberapa cepat ayunannya berhenti. */
const SPRING = { pull: 80, damping: 12 }
const PERSPECTIVE = 900

type Debris = { element: HTMLElement; way: number[]; turn: number[] }
type Held = { blasting: boolean; charge: number }

/** Menentukan ke mana satu benda terlempar. Tujuannya selalu di dalam layar supaya terlihat. */
function aim(element: HTMLElement, next: () => number): Debris[] {
  const box = element.getBoundingClientRect()
  if (!box.width || box.bottom < 0 || box.top > innerHeight) return []
  const [x, y] = [box.left + box.width / 2, box.top + box.height / 2]
  // Yang ada di bawah, seperti judul, terlempar ke atas supaya tidak langsung hilang dari layar.
  const rise = y > innerHeight * 0.65 ? -innerWidth * 0.3 : (y - innerHeight / 2) * 0.4
  const angle = Math.atan2(rise, x - innerWidth / 2) + (next() - 0.5) * 2
  const reach = (0.1 + 0.42 * next()) * Math.min(innerHeight, innerWidth * 1.2)
  // Benda yang lebar berputar lebih sedikit, supaya tidak menyapu seluruh layar.
  const loose = clamp(150 / box.width, 0.2, 1)
  const to = [x + Math.cos(angle) * reach, y + Math.sin(angle) * reach]
  return [
    {
      element,
      way: [
        clamp(to[0]!, innerWidth * 0.04, innerWidth * 0.96) - x,
        clamp(to[1]!, innerHeight * 0.05, innerHeight * 0.92) - y,
        (next() - 0.4) * 520 * loose,
      ],
      turn: [110, 110, 90].map((limit) => (next() - 0.5) * limit * loose),
    },
  ]
}

/**
 * Semua yang tampil di layar ikut terkena ledakan: bergetar selama tenaganya dikumpulkan, terlempar
 * satu per satu, melayang selama klik ditahan, lalu tersedot kembali ke tempatnya. Yang ikut
 * terlempar ditandai data-hempas, dan yang ikut bergetar data-getar.
 */
export function createDebris() {
  const root = document.documentElement
  const shaken = [...document.querySelectorAll<HTMLElement>('[data-getar]')]
  const light = document.querySelector<HTMLElement>('.cahaya')
  const next = random(41)
  let debris: Debris[] = []
  let [amount, speed, held, impact, resting] = [0, 0, 0, 0, true]

  function launch() {
    debris = [...document.querySelectorAll<HTMLElement>('[data-hempas]')].flatMap((element) =>
      aim(element, next),
    )
    impact = 1
    held = 0
  }

  function clear() {
    for (const { element } of debris) element.style.transform = ''
    for (const element of shaken) element.style.translate = ''
    if (light) light.style.opacity = ''
    debris = []
    ;[amount, speed, impact, resting] = [0, 0, 0, true]
    root.removeAttribute('data-ledakan')
  }

  return {
    step(seconds: number, { blasting, charge }: Held) {
      if (resting && !blasting && !charge) return
      resting = false
      // Lapisan tiap benda disiapkan sebelum meledak, supaya ledakannya tidak tersendat.
      if (charge > 0.25) root.toggleAttribute('data-ledakan', true)
      if (blasting && !debris.length) launch()
      held += seconds
      // Selama ditahan, semuanya terus menjauh pelan.
      const goal = blasting ? 1 + 0.35 * (1 - Math.exp(-held / 3)) : 0
      speed += ((goal - amount) * SPRING.pull - speed * SPRING.damping) * seconds
      amount += speed * seconds
      impact *= Math.exp(-seconds * 5)

      const shake = 4 * charge * charge + 16 * impact
      const offset = () => `${((next() - 0.5) * 2 * shake).toFixed(1)}px`
      const translate = `${offset()} ${offset()}`
      for (const element of shaken) element.style.translate = translate
      if (light) light.style.opacity = (1 - 0.7 * charge).toFixed(2)
      for (const { element, way, turn } of debris) {
        const [x, y, z] = way.map((value) => (value * amount).toFixed(1))
        const [rx, ry, rz] = turn.map((value) => (value * amount).toFixed(1))
        element.style.transform = `perspective(${PERSPECTIVE}px) translate3d(${x}px, ${y}px, ${z}px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg)`
      }
      if (!blasting && !charge && Math.abs(amount) + Math.abs(speed) < 0.004) clear()
    },
    clear,
  }
}
