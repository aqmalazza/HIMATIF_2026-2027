import { waitForContext } from '@/components/webgl/context'
import { createProgram } from '@/components/webgl/program'
import { createQuality } from '@/components/webgl/quality'
import { approach, clamp } from '@/components/motion/math'
import { themes } from '../logo-stage/config'
import { objects } from './shaders/objects'
import { objectFragment, screenVertex } from './shaders/scene'

/** Paling banyak piksel kanvas, supaya kartu grafis laptop biasa tetap lancar. */
const PIXELS = 620_000
/** Banyaknya petak di sisi terpendek kanvas saat bendanya berganti. */
const TILES = 22

/**
 * Bagian perjalanan teks berikutnya saat bendanya mulai dan selesai berganti: 0 di tepi bawah layar,
 * 1 di tempat bacanya. Bendanya diam sampai teks itu jelas terlihat, dan selesai tepat sebelum tiba.
 */
const SWAP = { start: 0.2, end: 0.95 }

/**
 * Laju pergantian tercepat, dalam langkah per detik. Secepat apa pun digulir, petaknya tetap sempat
 * terlihat: satu pergantian penuh berjalan paling sedikit satu setengah detik.
 */
const PACE = 0.5

/** Bagian pergantian yang sudah berjalan, dari posisi di antara dua langkah. */
export const shiftOf = (place: number) => {
  const from = Math.floor(place)
  return { from, shift: clamp((place - from - SWAP.start) / (SWAP.end - SWAP.start)) }
}

/** Langkah yang bendanya sedang tampil. Berpindah di tengah pergantian. */
export const shownStep = (place: number) => Math.floor(place + 1 - (SWAP.start + SWAP.end) / 2)

/** Posisi benda berikutnya saat mengejar posisi baca. Yang tertinggal jauh mengejar lebih cepat. */
export function follow(now: number, goal: number, seconds: number) {
  const left = goal - now
  const most = PACE * Math.max(1, Math.abs(left)) ** 2 * seconds
  return now + clamp(left * approach(seconds, 9), -most, most)
}

function pose(time: number, tiltX: number, tiltY: number) {
  const [ry, rx] = [0.5 * Math.sin(time * 0.3) + 0.35 + tiltX * 0.45, 0.42 + tiltY * 0.3]
  const [cy, sy, cx, sx] = [Math.cos(ry), Math.sin(ry), Math.cos(rx), Math.sin(rx)]
  return [cy, sx * sy, -cx * sy, 0, cx, sx, sy, -sx * cy, cx * cy]
}

/**
 * Menggambar benda setiap langkah Visi Misi. `place` memberi posisi baca: 0 saat visi dibaca, 1
 * saat misi pertama, dan seterusnya. Kartu grafisnya baru dipakai saat section ini sudah
 * dekat, dan berhenti menggambar begitu tidak terlihat. `show` dipanggil dengan posisi bendanya.
 */
export function startVisionStage(
  canvas: HTMLCanvasElement,
  place: () => number,
  show: (now: number) => void,
) {
  const root = document.documentElement
  const stop = new AbortController()
  const { signal } = stop
  const quality = createQuality(() => resize())
  let gl: WebGL2RenderingContext | undefined
  let programs: ReturnType<typeof createProgram>[] = []
  let [visible, frame, last, time, now] = [false, 0, 0, 0, place()]
  let [tiltX, tiltY, goalX, goalY] = [0, 0, 0, 0]

  function resize() {
    const { clientWidth: width, clientHeight: height } = canvas
    const dense = Math.min(Math.max(1.5, devicePixelRatio), Math.sqrt(PIXELS / (width * height)))
    canvas.width = Math.max(1, Math.round(width * dense * quality.scale))
    canvas.height = Math.max(1, Math.round(height * dense * quality.scale))
  }

  function draw() {
    const { width, height } = canvas
    const { from, shift } = shiftOf(clamp(now, 0, Number(canvas.dataset.jumlah) - 1))
    const scene = {
      ...(root.dataset.tema === 'cerah' ? themes.cerah : themes.malam),
      uView: [width, height],
      uTime: time,
      uShift: shift,
      uCell: Math.max(8, Math.round(Math.min(width, height) / TILES / 8) * 8),
      uTurn: pose(time, tiltX, tiltY),
    }
    gl!.viewport(0, 0, width, height)
    gl!.clear(gl!.COLOR_BUFFER_BIT)
    const sides = [0, 1].filter((side) => shift !== 1 - side)
    const used = sides.map((side) => programs[(from + side) % objects.length])
    // Selama programnya belum jadi, lambang garisnya yang tampil.
    canvas.toggleAttribute('data-siap', used.every(Boolean))
    used.forEach((program, index) => {
      program?.use({ ...scene, uSide: sides[index]! })
      if (program) gl!.drawArrays(gl!.TRIANGLES, 0, 3)
    })
  }

  function tick(stamp: number) {
    frame = 0
    if (!visible || document.hidden || !programs.length) return
    frame = requestAnimationFrame(tick)
    if (quality.skips()) return
    const passed = stamp - last
    const milliseconds = Math.min(50, passed)
    last = stamp
    quality.record(milliseconds)
    const seconds = milliseconds / 1000
    time += seconds
    // Di perangkat lambat pun lamanya sama, jadi waktunya tidak dibatasi seperti gerak lainnya.
    now = follow(now, place(), Math.min(1, passed / 1000))
    show(now)
    tiltX += (goalX - tiltX) * approach(seconds, 3)
    tiltY += (goalY - tiltY) * approach(seconds, 3)
    draw()
  }

  function wake() {
    if (frame || !visible || !programs.length) return
    last = performance.now()
    now = place()
    frame = requestAnimationFrame(tick)
  }

  /** Program disusun kartu grafis satu per satu di latar belakang, supaya gulirnya tetap lancar. */
  async function prepare(context: WebGL2RenderingContext) {
    gl = context
    const parallel = context.getExtension('KHR_parallel_shader_compile')
    context.enable(context.BLEND)
    context.blendFunc(context.ONE, context.ONE_MINUS_SRC_ALPHA)
    resize()
    for (const object of objects.slice(0, Number(canvas.dataset.jumlah))) {
      const next = createProgram(context, screenVertex, objectFragment(object))
      while (
        parallel &&
        !signal.aborted &&
        !context.isContextLost() &&
        !context.getProgramParameter(next.program, parallel.COMPLETION_STATUS_KHR)
      )
        await new Promise((done) => setTimeout(done, 40))
      if (signal.aborted || context.isContextLost()) return
      if (!context.getProgramParameter(next.program, context.LINK_STATUS)) return
      programs.push(next)
      wake()
    }
  }

  function pause() {
    cancelAnimationFrame(frame)
    frame = 0
    programs = []
    canvas.removeAttribute('data-siap')
  }

  const size = new ResizeObserver(() => {
    if (!programs.length) return
    resize()
    draw()
  })
  size.observe(canvas)

  const watcher = new IntersectionObserver(([entry]) => {
    visible = entry!.isIntersecting
    wake()
  })
  watcher.observe(canvas)

  // Dibuka saat jaraknya tinggal empat layar, karena menyusun keenam bendanya butuh beberapa detik.
  const nearby = new IntersectionObserver(
    ([entry]) => {
      if (!entry!.isIntersecting) return
      nearby.disconnect()
      void waitForContext(canvas, signal, () => {}).then((context) => context && prepare(context))
    },
    { rootMargin: '400% 0px' },
  )
  nearby.observe(canvas)

  const listen = (target: EventTarget, name: string, run: (event: PointerEvent) => void) =>
    target.addEventListener(name, run as EventListener, { signal, passive: true })
  listen(document, 'visibilitychange', wake)
  listen(window, 'pointermove', ({ pointerType, clientX, clientY }) => {
    if (pointerType !== 'mouse') return
    goalX = (clientX / innerWidth) * 2 - 1
    goalY = (clientY / innerHeight) * 2 - 1
  })
  canvas.addEventListener(
    'webglcontextlost',
    (event) => {
      event.preventDefault()
      pause()
    },
    { signal },
  )
  listen(canvas, 'webglcontextrestored', () => gl && void prepare(gl))

  return () => {
    stop.abort()
    size.disconnect()
    watcher.disconnect()
    nearby.disconnect()
    pause()
  }
}
