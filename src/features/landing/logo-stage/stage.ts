import { waitUntilIdle } from '@/components/motion/idle-queue'
import { DUST, PACE, themes } from './config'
import { waitForContext } from './gl/context'
import { createRenderer, type Renderer } from './gl/renderer'
import { approach, createHold, follow } from './hold'
import { findElements, measure, type Layout } from './layout'
import { createLoading } from './loading'
import { clamp, smooth } from './math'
import { buildMesh, type Mesh } from './mesh/build-mesh'
import { createQuality } from './quality'
import { brightness, composeScene, type Motion } from './scene'
import { spreadTarget } from './timeline'

/**
 * Panggung kedua logo: menyiapkan kepingannya, lalu menggambarnya selama terlihat. Selama belum
 * siap, halaman tetap di status memuat. Mengembalikan fungsi untuk menghentikannya.
 */
export function startLogoStage() {
  const elements = findElements()
  if (!elements) return
  const { canvas, hero, stage } = elements
  const root = document.documentElement
  const stop = new AbortController()
  const { signal } = stop
  const loading = createLoading(stage)
  const hold = createHold((blasting) => root.toggleAttribute('data-ledakan', blasting))
  const quality = createQuality(() => resize())

  let mesh: Mesh | undefined
  let renderer: Renderer | undefined
  let layout: Layout
  let [frame, last, ratio, pointerX, pointerY] = [0, 0, 1, 0, 0]
  const motion: Motion = {
    time: 0,
    scroll: 0,
    spread: 1,
    blast: 0,
    charge: 0,
    tiltX: 0,
    tiltY: 0,
  }

  function resize() {
    layout = measure(elements!)
    ratio = Math.min(devicePixelRatio, layout.width < 768 ? 1.75 : 1.5) * quality.scale
    canvas.width = Math.round(layout.width * ratio)
    canvas.height = Math.round(layout.height * ratio)
  }

  const applyTheme = () =>
    renderer?.setTheme(root.dataset.tema === 'cerah' ? themes.cerah : themes.malam)

  /** Memajukan semua gerak selama `seconds`. */
  function advance(seconds: number) {
    motion.time += seconds
    // Posisi gulir sudah dihaluskan Lenis. Di sini hanya diredam sedikit untuk gulir sentuh.
    motion.scroll += (scrollY - motion.scroll) * approach(seconds, 14)
    motion.tiltX += (pointerX - motion.tiltX) * approach(seconds, PACE.pointer)
    motion.tiltY += (pointerY - motion.tiltY) * approach(seconds, PACE.pointer)
    Object.assign(motion, hold.step(seconds))

    const { height, end } = layout
    const goal = spreadTarget({
      seconds: motion.time,
      page: motion.scroll / height,
      end: end / height,
    })
    motion.spread = follow(motion.spread, goal, approach(seconds, PACE.spread))
  }

  function draw() {
    const spread = clamp(Math.max(motion.spread, motion.blast))
    const scene = composeScene(layout, { ...motion, spread }, ratio)
    renderer!.draw(scene, smooth(0.15, 0.7, spread) * 0.2)
    canvas.style.setProperty('--terang', brightness(motion.scroll / layout.height).toFixed(2))
  }

  const isVisible = () => !document.hidden && scrollY < layout.bottom

  function tick(now: number) {
    if (!isVisible()) {
      frame = 0
      canvas.style.visibility = 'hidden'
      return
    }
    frame = requestAnimationFrame(tick)
    if (quality.skips()) return
    const milliseconds = Math.min(50, now - last)
    last = now
    advance(milliseconds / 1000)
    draw()
    // Status memuat baru berakhir setelah gambar pertamanya jadi.
    if (root.dataset.panggung !== 'hidup') loading.done()
    quality.record(milliseconds)
  }

  function wake() {
    if (!renderer || frame || !isVisible()) return
    canvas.style.visibility = ''
    last = performance.now()
    motion.scroll = scrollY
    frame = requestAnimationFrame(tick)
  }

  function pause() {
    renderer = undefined
    cancelAnimationFrame(frame)
    frame = 0
    canvas.style.visibility = 'hidden'
  }

  async function prepareMesh() {
    const phone = innerWidth < 768
    const steps = buildMesh(phone ? DUST.phone : DUST.desktop)
    for (;;) {
      await waitUntilIdle()
      if (signal.aborted) return
      const step = steps.next()
      if (step.done) return step.value
      loading.progress(0.2 + 0.6 * step.value)
    }
  }

  async function begin(gl: WebGL2RenderingContext) {
    // Program disusun kartu grafis di latar belakang, sementara prosesor menyusun kepingannya.
    const next = createRenderer(gl)
    mesh ??= await prepareMesh()
    loading.progress(0.9)
    while (!signal.aborted && !gl.isContextLost() && !next.isCompiled())
      await new Promise((done) => requestAnimationFrame(done))
    // Jika kartu grafisnya hilang lagi, persiapan diulang setelah dikembalikan.
    if (signal.aborted || gl.isContextLost() || !mesh || !next.load(mesh)) return
    renderer = next
    applyTheme()
    resize()
    loading.progress(1)
    wake()
  }

  const observer = new ResizeObserver(() => {
    if (!renderer) return
    resize()
    if (frame) draw()
  })
  observer.observe(hero)
  observer.observe(canvas)

  const listen = (target: EventTarget, name: string, run: (event: PointerEvent) => void) =>
    target.addEventListener(name, run as EventListener, { signal, passive: true })
  listen(window, 'scroll', wake)
  listen(document, 'visibilitychange', wake)
  listen(document, 'tema', applyTheme)
  listen(window, 'pointermove', ({ pointerType, clientX, clientY }) => {
    if (pointerType !== 'mouse') return
    pointerX = (clientX / innerWidth) * 2 - 1
    pointerY = (clientY / innerHeight) * 2 - 1
  })
  listen(hero, 'pointerdown', ({ button, target }) => {
    if (button === 0 && renderer && !(target as Element).closest('a, button')) hold.press()
  })
  for (const name of ['pointerup', 'pointercancel', 'blur']) listen(window, name, hold.release)

  /** Sistem bisa mengambil kartu grafis kapan saja, lalu mengembalikannya. */
  function handleLoss(event: Event) {
    event.preventDefault()
    pause()
    hold.release()
    loading.progress(0.8)
  }

  loading.progress(0.1)
  void waitForContext(canvas, signal, loading.hold).then((gl) => {
    if (!gl) return
    canvas.addEventListener('webglcontextlost', handleLoss, { signal })
    listen(canvas, 'webglcontextrestored', () => void begin(gl))
    return begin(gl)
  })

  return () => {
    stop.abort()
    observer.disconnect()
    pause()
    hold.release()
    loading.clear()
  }
}
