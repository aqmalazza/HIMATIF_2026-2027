import { buildGeometry, logoSizes, type Geometry } from './geometry'
import { fragmentShader, vertexShader } from './shaders'

/*
 * Mesin animasi bongkar pasang kedua logo, digambar kartu grafis lewat WebGL. Kepingannya dibuat
 * dari berkas SVG logo oleh scripts/pecah-logo.mts. Tanpa pustaka 3D supaya unduhannya kecil.
 */
export type Phase = 'utuh' | 'bongkar' | 'pasang'
type Listener = {
  onPhase: (phase: Phase) => void
  /** Bagian logo yang sedang terpasang, 0 sampai 1. */
  onProgress: (assembled: number) => void
}

/** Satu putaran, dalam detik: utuh, dibongkar, melayang, dipasang, lalu utuh lagi. */
const LOOP = 18
const [APART, FLOAT, TOGETHER, WHOLE] = [3.2, 7.6, 9.6, 14.4]

// Cahaya studio tiap tema: langit-langit, lantai, lampu utama, lampu hangat, garis, terang bahan.
const themes = {
  malam: {
    uSky: [0.2, 0.23, 0.38],
    uGround: [0.01, 0.01, 0.02],
    uKey: [1.5, 1.55, 1.75],
    uWarm: [1.25, 0.78, 0.36],
    uLine: [0.86, 0.82, 0.74],
    uLift: 0.72,
  },
  cerah: {
    uSky: [0.62, 0.64, 0.72],
    uGround: [0.12, 0.11, 0.13],
    uKey: [1.7, 1.68, 1.62],
    uWarm: [1.2, 0.86, 0.5],
    uLine: [0.2, 0.2, 0.34],
    uLift: 1.15,
  },
}

const clamp = (v: number, low = 0, high = 1) => Math.min(high, Math.max(low, v))
const smooth = (from: number, to: number, v: number) => {
  const t = clamp((v - from) / (to - from))
  return t * t * (3 - 2 * t)
}

let geometry: Geometry | undefined

/**
 * Membuka kanvas 3D. Tanpa kartu grafis yang layak, WebGL dikerjakan prosesor dan seluruh halaman
 * ikut tersendat. Perangkat seperti itu mendapat kedua logo yang berayun dengan CSS saja.
 */
export function openStage() {
  const gl = document
    .querySelector<HTMLCanvasElement>('[data-panggung]')
    ?.getContext('webgl2', { failIfMajorPerformanceCaveat: true, powerPreference: 'low-power' })
  // Sebagian peramban tetap memberi WebGL buatan prosesor, jadi nama kartunya diperiksa juga.
  const names = gl?.getExtension('WEBGL_debug_renderer_info')
  const card = String(gl?.getParameter(names?.UNMASKED_RENDERER_WEBGL ?? gl.RENDERER))
  if (gl && !/swiftshader|llvmpipe|softpipe|software|basic render/i.test(card)) return gl
  document.documentElement.dataset.datar = ''
}

/** Menyusun kepingan sekali saja. Dipisah supaya bisa dikerjakan lebih dulu saat senggang. */
export function prepareLogos() {
  geometry ??= buildGeometry()
  return geometry
}

/** Putaran logo kiri dan kanan pada sumbu tegak dan mendatar, untuk uniform mat3. */
function turn(ry: number, rx: number) {
  const [cy, sy, cx, sx] = [Math.cos(ry), Math.sin(ry), Math.cos(rx), Math.sin(rx)]
  return [cy, sx * sy, -cx * sy, 0, cx, sx, sy, -sx * cy, cx * cy]
}

function compile(gl: WebGL2RenderingContext) {
  const program = gl.createProgram()
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertexShader],
    [gl.FRAGMENT_SHADER, fragmentShader],
  ] as const) {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  return program
}

/** Mengirim bentuk kepingan ke kartu grafis. */
function upload(gl: WebGL2RenderingContext, program: WebGLProgram, shape: Geometry) {
  gl.bindVertexArray(gl.createVertexArray())
  const attribute = (
    name: string,
    values: ArrayBufferView<ArrayBuffer>,
    size: number,
    type: number,
    normalized: boolean,
  ) => {
    const location = gl.getAttribLocation(program, name)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, values, gl.STATIC_DRAW)
    gl.enableVertexAttribArray(location)
    gl.vertexAttribPointer(location, size, type, normalized, 0, 0)
  }
  attribute('aPosition', shape.positions as Float32Array<ArrayBuffer>, 3, gl.FLOAT, false)
  attribute('aNormal', shape.normals as Int8Array<ArrayBuffer>, 4, gl.BYTE, true)
  attribute('aColor', shape.colors as Uint8Array<ArrayBuffer>, 4, gl.UNSIGNED_BYTE, true)
  attribute('aBody', shape.bodies as Uint8Array<ArrayBuffer>, 1, gl.UNSIGNED_BYTE, false)

  const indices = new Uint16Array([...shape.triangles, ...shape.lines])
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW)

  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, shape.bodyCount, 3, 0, gl.RGBA, gl.FLOAT, shape.table)
  for (const side of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER])
    gl.texParameteri(gl.TEXTURE_2D, side, gl.NEAREST)
}

/** Menjalankan animasi. Mengembalikan fungsi untuk menghentikannya. */
export function startLogoStage({ onPhase, onProgress }: Listener) {
  const root = document.documentElement
  const canvas = document.querySelector<HTMLCanvasElement>('[data-panggung]')
  const images = [...document.querySelectorAll<HTMLElement>('[data-logo]')]
  const hero = document.getElementById('beranda')
  const title = hero?.querySelector('h1')
  const end = document.querySelector<HTMLElement>('[data-akhir-panggung]')
  if (!canvas || !hero || !title || !end || images.length === 0) return
  const gl = openStage()
  if (!gl) return

  const stop = new AbortController()
  const { signal } = stop
  const shape = prepareLogos()
  let program = compile(gl)
  let parallel = gl.getExtension('KHR_parallel_shader_compile')
  const places = new Map<string, WebGLUniformLocation | null>()
  const at = (name: string) => {
    if (!places.has(name)) places.set(name, gl.getUniformLocation(program, name))
    return places.get(name)!
  }

  let ready = false
  let [width, height, ratio, quality] = [0, 0, 1, 1]
  const homes = [
    [0, 0, 0],
    [0, 0, 0],
  ] as [number, number, number][]
  /** Kotak judul dan kotak terminal: titik tengah, lalu setengah lebar dan setengah tingginya. */
  let quiet: number[] = []
  let endTop = 0
  let [frame, last, time, slow, frames] = [0, 0, 0, 0, 0]
  let [half, skip] = [false, false]
  /** Berapa kali berturut-turut lajunya mulus, dan sisa kesempatan mempertajam lagi. */
  let [calm, retries] = [0, 2]
  let [pressed, press, scroll, pointerX, pointerY, tiltX, tiltY] = [false, 0, 0, 0, 0, 0, 0]
  let phase: Phase | undefined

  function measure() {
    width = canvas!.clientWidth
    height = canvas!.clientHeight
    ratio = Math.min(devicePixelRatio, width < 768 ? 1.75 : 1.5) * quality
    canvas!.width = Math.round(width * ratio)
    canvas!.height = Math.round(height * ratio)
    for (const image of images) {
      // offset* tidak terpengaruh animasi CSS pada gambarnya.
      const box = image.getBoundingClientRect()
      const logo = Number(image.dataset.logo)
      homes[logo] = [
        box.left + box.width / 2,
        box.top + scrollY + box.height / 2,
        box.width / logoSizes[logo]!.width,
      ]
    }
    quiet = [title!.children, hero!.querySelectorAll('.terminal')].flatMap((lines) => {
      const boxes = [...lines].map((line) => line.getBoundingClientRect())
      const [left, right] = [
        Math.min(...boxes.map((box) => box.left)),
        Math.max(...boxes.map((box) => box.right)),
      ]
      const [top, bottom] = [boxes[0]!.top + scrollY, boxes.at(-1)!.bottom + scrollY]
      return [(left + right) / 2, (top + bottom) / 2, (right - left) / 2, (bottom - top) / 2]
    })
    endTop = end!.offsetTop
  }

  function readTheme() {
    const theme = root.dataset.tema === 'cerah' ? themes.cerah : themes.malam
    for (const [name, value] of Object.entries(theme))
      if (typeof value === 'number') gl!.uniform1f(at(name), value)
      else gl!.uniform3fv(at(name), value)
  }

  /** Seberapa jauh logo terbongkar pada detik ini: 0 = utuh, 1 = terpencar penuh. */
  function loop() {
    const now = time % LOOP
    const next = now < APART || now > WHOLE ? 'utuh' : now < TOGETHER ? 'bongkar' : 'pasang'
    if (next !== phase) {
      root.dataset.fase = phase = next
      onPhase(next)
    }
    return now < FLOAT
      ? clamp((now - APART) / (FLOAT - APART))
      : 1 - clamp((now - TOGETHER) / (WHOLE - TOGETHER))
  }

  function draw() {
    const page = scroll / height
    const ending = smooth(endTop - height * 0.9, endTop - height * 0.15, scroll)
    const ghost = smooth(0.1, 0.5, page)
    const spread = Math.max(loop(), press, smooth(0.02, 0.75, page) * 0.85) * (1 - ending)
    const awake = smooth(0.2, 3, time)
    const focal = Math.max(width, height) * 1.35
    onProgress(1 - spread)

    gl!.viewport(0, 0, canvas!.width, canvas!.height)
    gl!.clear(gl!.COLOR_BUFFER_BIT | gl!.DEPTH_BUFFER_BIT)
    gl!.uniform2f(at('uView'), width, height)
    gl!.uniform1f(at('uRatio'), ratio)
    gl!.uniform1f(at('uFocal'), focal)
    gl!.uniform1f(at('uSpread'), spread)
    gl!.uniform1f(at('uTime'), time)
    gl!.uniform1f(at('uGhost'), ghost * (1 - 0.35 * ending))
    gl!.uniform4fv(
      at('uQuiet'),
      quiet.map((v, i) => (i % 4 === 1 ? v - scroll : v)),
    )

    // Setelah hero terlewati, kedua logo bergeser ke tengah layar.
    const middle = height / 2 - (homes[0]![1] + homes[1]![1]) / 2
    const shift = middle * smooth(0.4, 1.2, page)
    gl!.uniform3fv(
      at('uHome'),
      homes.flatMap(([x, y, scale]) => [x, y + shift, scale]),
    )
    gl!.uniformMatrix3fv(
      at('uTurn'),
      false,
      [1, -1].flatMap((side) =>
        turn(
          (side * (0.34 + 0.24 * Math.sin(time * 0.3)) + tiltX * 0.3 + side * ending * 0.35) *
            awake,
          (0.2 + 0.08 * Math.sin(time * 0.22 + side) - tiltY * 0.2) * awake,
        ),
      ),
    )
    const outline = smooth(0.15, 0.7, spread) * (0.2 - 0.08 * ghost)
    if (outline > 0.004) {
      gl!.uniform1f(at('uFrame'), outline)
      gl!.depthMask(false)
      gl!.drawElements(
        gl!.LINES,
        shape.lines.length,
        gl!.UNSIGNED_SHORT,
        shape.triangles.length * 2,
      )
      gl!.depthMask(true)
    }
    gl!.uniform1f(at('uFrame'), 0)
    gl!.drawElements(gl!.TRIANGLES, shape.triangles.length, gl!.UNSIGNED_SHORT, 0)
  }

  const visible = () => !document.hidden && scrollY < endTop + end!.offsetHeight

  function tick(now: number) {
    if (!visible()) {
      frame = 0
      canvas!.style.visibility = 'hidden'
      return
    }
    frame = requestAnimationFrame(tick)
    if (half && (skip = !skip)) return
    const step = Math.min(50, now - last)
    last = now
    time += step / 1000
    const blend = (speed: number) => 1 - Math.exp((-step / 1000) * speed)
    scroll += (scrollY - scroll) * blend(7)
    press += ((pressed ? 1 : 0) - press) * blend(pressed ? 1.8 : 0.9)
    tiltX += (pointerX - tiltX) * blend(2)
    tiltY += (pointerY - tiltY) * blend(2)
    draw()
    // Gambar diam baru disembunyikan setelah kepingannya tergambar di tempat yang sama.
    root.dataset.panggungHidup ??= ''

    // Di perangkat lambat, ketajaman gambar diturunkan dulu. Jika masih berat, gambar dibuat
    // setengah laju supaya halaman tetap ringan disentuh dan digulir. Jika lambatnya hanya
    // sebentar, ketajamannya dikembalikan.
    if (half) return
    slow += step > 24 ? 1 : 0
    if (++frames === 16) {
      calm = slow ? 0 : calm + 1
      if (slow > 7) {
        if (quality < 0.6) half = true
        else quality *= 0.75
        measure()
      } else if (calm > 10 && quality < 1 && retries) {
        quality = Math.min(1, quality / 0.75)
        ;[calm, retries] = [0, retries - 1]
        measure()
      }
      ;[slow, frames] = [0, 0]
    }
  }

  function wake() {
    if (!ready || frame || !visible()) return
    canvas!.style.visibility = ''
    last = performance.now()
    scroll = scrollY
    frame = requestAnimationFrame(tick)
  }

  function begin() {
    if (signal.aborted) return
    // Menunggu program selesai disusun di latar belakang, supaya halaman tidak tersendat.
    if (parallel && !gl!.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR)) {
      frame = requestAnimationFrame(begin)
      return
    }
    frame = 0
    if (!gl!.getProgramParameter(program, gl!.LINK_STATUS)) return
    gl!.useProgram(program)
    upload(gl!, program, shape)
    gl!.enable(gl!.DEPTH_TEST)
    gl!.enable(gl!.BLEND)
    gl!.blendFunc(gl!.ONE, gl!.ONE_MINUS_SRC_ALPHA)
    readTheme()
    measure()
    ready = true
    wake()
  }

  const resize = new ResizeObserver(() => {
    if (!ready) return
    measure()
    if (frame) draw()
  })
  resize.observe(hero)
  resize.observe(canvas)
  const listen = (target: EventTarget, name: string, run: (event: PointerEvent) => void) =>
    target.addEventListener(name, run as EventListener, { signal, passive: true })
  listen(window, 'scroll', wake)
  listen(document, 'visibilitychange', wake)
  listen(document, 'tema', () => ready && readTheme())
  listen(window, 'pointermove', (event) => {
    if (event.pointerType !== 'mouse') return
    pointerX = (event.clientX / width) * 2 - 1
    pointerY = (event.clientY / height) * 2 - 1
  })
  listen(hero, 'pointerdown', (event) => {
    pressed = !(event.target as Element).closest('a, button')
  })
  for (const name of ['pointerup', 'pointercancel', 'blur'])
    listen(window, name, () => (pressed = false))
  function pause() {
    ready = false
    cancelAnimationFrame(frame)
    frame = 0
    canvas!.style.visibility = 'hidden'
    delete root.dataset.panggungHidup
    delete root.dataset.fase
    phase = undefined
  }
  // HP sering mengambil kartu grafis saat tab ditinggal. Gambar logo diam tampil dulu, lalu
  // panggungnya disusun ulang begitu kartu grafisnya dikembalikan.
  canvas.addEventListener(
    'webglcontextlost',
    (event) => {
      event.preventDefault()
      pause()
    },
    { signal },
  )
  listen(canvas, 'webglcontextrestored', () => {
    program = compile(gl)
    // Ekstensi yang lama ikut hilang. Tanpa diminta ulang, Safari menunggu program ini selamanya.
    parallel = gl.getExtension('KHR_parallel_shader_compile')
    places.clear()
    begin()
  })
  begin()

  return () => {
    stop.abort()
    resize.disconnect()
    pause()
  }
}
