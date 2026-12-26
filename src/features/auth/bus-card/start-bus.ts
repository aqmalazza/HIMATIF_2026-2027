import { lanes } from './circuit'

export type BusStatus = 'idle' | 'checking' | 'refused' | 'open'

type Level = 'DEBUG' | 'INFO' | 'WARN'
type Line = [level: Level, module: string, text: string]

/** Jarak antarkejadian saat kartunya sedang santai (milidetik). */
const BEAT = 620
/** Pembukanya selesai digambar pada waktu ini, lalu kejadian santainya dimulai. */
const OPENING = 2400
const MAX_LINES = 12

// Log semu. Hanya hiasan: tidak pernah memuat isi yang diketik atau setelan pengaman (MSK-02).
const opening: Line[] = [
  ['INFO', 'boot', 'asup ready'],
  ['DEBUG', 'bus', `route(${lanes.length}) from chip`],
  ['DEBUG', 'bus', 'nodes: circle, square, triangle'],
  ['DEBUG', 'chip', 'core online'],
  ['INFO', 'auth', 'waiting for credentials'],
]
const interludes: Line[] = [
  ['DEBUG', 'chip', 'clock stable, phase=0'],
  ['INFO', 'auth', 'waiting for credentials'],
  ['DEBUG', 'bus', 'arbiter: lane free'],
  ['DEBUG', 'mem', 'cache line refreshed'],
  ['WARN', 'bus', 'retry lane, resolved'],
  ['DEBUG', 'chip', 'heartbeat ok'],
]
const reactions: Partial<Record<BusStatus, Line>> = {
  checking: ['INFO', 'auth', 'verify()'],
  refused: ['WARN', 'auth', 'rejected'],
  open: ['INFO', 'auth', 'session opened'],
}

/** Menghidupkan kartunya. Dengan gerakan minimal, yang tampil hanya gambar dan log yang diam. */
export function startBus(card: HTMLElement, log: HTMLElement) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
  const startedAt = performance.now()
  const timers: number[] = []
  const later = (run: () => void, delay: number) => timers.push(window.setTimeout(run, delay))
  let status: BusStatus = 'idle'
  let beats = 0
  let last = -1

  const drawn = [...card.querySelectorAll<SVGGElement>('[data-jalur]')].map((group) => {
    const [line, glow, core, node] = group.children as unknown as SVGGeometryElement[]
    const index = Number(group.dataset.jalur)
    return {
      index,
      line: line!,
      glow: glow!,
      core: core!,
      node: node!,
      length: line!.getTotalLength(),
    }
  })

  function write([level, module, text]: Line) {
    const line = document.createElement('p')
    const time = document.createElement('i')
    const tag = document.createElement('b')
    time.textContent = ((performance.now() - startedAt) / 1000).toFixed(3).padStart(7)
    tag.textContent = level.padEnd(5)
    tag.dataset.tingkat = level
    line.append(time, '  ', tag, `  ${module.padEnd(5)} ${text}`)
    log.append(line)
    while (log.childElementCount > MAX_LINES) log.firstElementChild!.remove()
    if (calm) return
    const from = { transform: `translateY(${line.offsetHeight}px)` }
    const options = { duration: 420, easing: 'cubic-bezier(.2, .8, .2, 1)' }
    for (const item of log.children) item.animate([from, { transform: 'none' }], options)
    line.animate({ opacity: [0, 1] }, options)
  }

  /** Satu denyut data. Arah masuk berjalan dari ujung jalur menuju chip. */
  async function pulse(
    { glow, core, node, length }: (typeof drawn)[number],
    inbound = false,
    duration = 520 + length * 1.9,
  ) {
    const offsets = inbound ? [-1.02, 0.15] : [0.15, -1.02]
    const options = { duration, easing: 'cubic-bezier(.45, .05, .35, 1)' }
    const run = (path: SVGElement, opacity: number) =>
      path.animate(
        offsets.map((strokeDashoffset) => ({ strokeDashoffset, opacity })),
        options,
      )
    const bloom = () => {
      const rest = { transform: 'none', fill: 'var(--k-simpul)' }
      const peak = { transform: 'scale(1.55)', fill: 'var(--k-denyut-lebar)', offset: 0.25 }
      node.animate([rest, peak, rest], { duration: 900, easing: 'ease-out' })
    }
    run(glow, 0.26)
    if (inbound) bloom()
    await run(core, 1).finished
    if (!inbound) bloom()
  }

  /** Dua denyut keluar dari chip, lalu satu catatan lain, dan begitu seterusnya. */
  function beat() {
    if (status !== 'idle' || document.hidden) return
    if (++beats % 3 === 0) return write(interludes[(beats / 3) % interludes.length]!)
    let next = last
    while (next === last) next = Math.floor(Math.random() * drawn.length)
    last = next
    const lane = drawn[next]!
    const sentAt = performance.now()
    const name = `D${String(lane.index).padStart(2, '0')} -> ${lanes[lane.index]!.node}`
    void pulse(lane).then(() => {
      if (status !== 'idle') return
      write(['DEBUG', 'bus', `${name}  ack ${((performance.now() - sentAt) / 100).toFixed(1)}us`])
    })
  }

  /** Jalurnya digambar dari chip ke ujungnya, lalu lognya mulai berjalan. */
  function draw() {
    for (const [order, { line, node, length }] of drawn.entries()) {
      const delay = 250 + order * 70
      const duration = 500 + length * 1.5
      line.animate(
        { strokeDashoffset: [1, 0] },
        { duration, delay, easing: 'cubic-bezier(.5, 0, .2, 1)', fill: 'backwards' },
      )
      node.animate(
        { transform: ['scale(0)', 'scale(1.3)', 'none'], offset: [0, 0.6, 1] },
        { duration: 420, delay: delay + duration - 90, easing: 'ease-out', fill: 'backwards' },
      )
    }
    for (const [order, line] of opening.entries()) later(() => write(line), 300 + order * 380)
    later(() => timers.push(window.setInterval(beat, BEAT)), OPENING)
  }

  /** Lognya ikut mencatat isian mana yang dibuka, tetapi tidak pernah isinya. */
  function noteFocus({ target }: FocusEvent) {
    if (target instanceof HTMLInputElement) write(['DEBUG', 'form', `focus: ${target.name}`])
  }

  document.addEventListener('focusin', noteFocus)
  if (calm) opening.forEach(write)
  else draw()

  return {
    show(next: BusStatus) {
      if (next === status) return
      status = next
      const line = reactions[next]
      if (line) write(line)
      if (next !== 'checking' || calm) return
      for (const [order, lane] of drawn.entries())
        later(() => void pulse(lane, true, 900), order * 45)
    },
    stop() {
      document.removeEventListener('focusin', noteFocus)
      // Nomor timeout dan interval berasal dari daftar yang sama.
      timers.forEach((timer) => clearTimeout(timer))
      log.replaceChildren()
    },
  }
}
