import { waitUntilIdle } from '@/components/motion/idle-queue'
import { approach, clamp, smooth } from '@/components/motion/math'
import type { Ink } from '../marquee/ink'
import type { createOpening } from '../opening/curtain'
import { OPENING, PACE, PIXELS, themes } from './config'
import { createDebris } from './debris'
import { waitForContext } from '@/components/webgl/context'
import { createRenderer, type Renderer } from './gl/renderer'
import { createHold, follow } from './hold'
import { findElements, measure, type Layout } from './layout'
import { buildMesh, type Mesh } from './mesh/build-mesh'
import { createQuality } from '@/components/webgl/quality'
import { brightness, composeScene, type Motion } from './scene'
import { spreadTarget } from './timeline'

/**
 * Panggung kedua logo: menyiapkan kepingannya, lalu menggambarnya selama terlihat. Selama belum
 * siap, tirai pembuka tetap menutup halaman. `ink` adalah huruf teks berjalan, yang ikut tampil di
 * permukaan kepingan di depannya. Mengembalikan fungsi untuk menghentikannya.
 */
export function startLogoStage(opening: ReturnType<typeof createOpening>, ink: Ink) {
  const elements = findElements()
  if (!elements) return opening.open()
  const { canvas, hero } = elements
  const root = document.documentElement
  const stop = new AbortController()
  const { signal } = stop
  const hold = createHold()
  const debris = createDebris()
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
    drift: 0,
    tiltX: 0,
    tiltY: 0,
  }

  function resize() {
    layout = measure(elements!)
    // Digambar lebih rapat daripada layarnya supaya tepinya halus, dengan batas jumlah piksel.
    const { width, height } = layout
    const dense = Math.min(2, Math.max(1.5, devicePixelRatio), Math.sqrt(PIXELS / (width * height)))
    ratio = Math.max(Math.min(1, devicePixelRatio), dense) * quality.scale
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
    const held = hold.step(seconds)
    Object.assign(motion, held)
    debris.step(seconds, held)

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
    // Posisi hurufnya dibaca tepat sebelum digambar, supaya tidak tertinggal dari halamannya.
    renderer!.setInk(ink)
    scene.uInk = [ink.left, ink.top - scrollY, ink.width, ink.height]
    renderer!.draw(scene, smooth(0.04, 0.4, spread) * 0.95)
    const moment = { page: motion.scroll / layout.height, end: layout.end / layout.height }
    canvas.style.setProperty('--terang', brightness(moment).toFixed(2))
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
    // Dinilai sebelum menggambar, karena mengubah ketajaman mengosongkan kanvasnya.
    quality.record(milliseconds)
    advance(milliseconds / 1000)
    draw()
    // Tirainya baru dibuka setelah gambar pertamanya jadi.
    if (!root.hasAttribute('data-panggung')) {
      root.toggleAttribute('data-panggung', true)
      opening.open()
    }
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
    // Selama kanvasnya tidak bisa dipakai, gambar logo diam yang tampil.
    root.removeAttribute('data-panggung')
    hold.release()
    debris.clear()
  }

  async function prepareMesh() {
    const steps = buildMesh()
    for (;;) {
      await waitUntilIdle()
      if (signal.aborted) return
      const step = steps.next()
      if (step.done) return step.value
      opening.progress(0.2 + 0.6 * step.value)
    }
  }

  async function begin(gl: WebGL2RenderingContext) {
    // Program disusun kartu grafis di latar belakang, sementara prosesor menyusun kepingannya.
    const next = createRenderer(gl)
    mesh ??= await prepareMesh()
    opening.progress(0.9)
    while (!signal.aborted && !gl.isContextLost() && !next.isCompiled())
      await new Promise((done) => requestAnimationFrame(done))
    // Jika kartu grafisnya hilang lagi, persiapan diulang setelah dikembalikan.
    if (signal.aborted || gl.isContextLost() || !mesh || !next.load(mesh)) return
    await opening.finish()
    if (signal.aborted || gl.isContextLost()) return
    renderer = next
    applyTheme()
    resize()
    // Jika tirainya sudah dilewati, logo langsung tampil terpasang tanpa pembukaan.
    if (opening.isOpen() && !motion.time)
      Object.assign(motion, { time: OPENING.float + OPENING.assemble, spread: 0 })
    wake()
    // Halaman bisa saja dibuka langsung di bagian bawah, jauh dari panggung.
    if (!frame) opening.open()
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
  }

  opening.progress(0.1)
  void waitForContext(canvas, signal, opening.wait).then((gl) => {
    if (!gl) return
    canvas.addEventListener('webglcontextlost', handleLoss, { signal })
    listen(canvas, 'webglcontextrestored', () => void begin(gl))
    return begin(gl)
  })

  return () => {
    stop.abort()
    observer.disconnect()
    pause()
    opening.stop()
  }
}
