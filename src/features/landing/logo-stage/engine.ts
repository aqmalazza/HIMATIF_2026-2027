import data from './pieces.json'

/*
 * Mesin animasi bongkar pasang kedua logo. Kepingannya dibuat dari berkas SVG logo oleh
 * scripts/pecah-logo.mts, lalu digambar di satu <canvas> sebagai benda tiga dimensi. Tidak memakai
 * pustaka 3D supaya unduhannya tetap kecil.
 */
type Shape = {
  p: number[][]
  f?: number
  s?: number
  w?: number
  a?: number
  o?: number
  g?: number[]
}
type Rgb = [number, number, number]

type Piece = {
  logo: number
  shapes: Shape[]
  layer: number
  depth: number
  /** Tempat asal, dihitung dari tengah logo. */
  x: number
  y: number
  /** Titik sudut yang tajam, tempat rusuk samping digambar. */
  corners: number[]
  /** Jarak titik terjauh dari tengah kepingan. */
  radius: number
  /** Arah terpencar (dalam ukuran layar), sumbu putar, besar putaran, dan giliran bergerak. */
  scatter: Rgb
  axis: Rgb
  spin: number
  delay: number
  order: number
  amount: number
}
type Home = { x: number; y: number; scale: number }

const LOOP = 11
const STAGGER = 0.7
const CYAN = 'rgb(0 216 240)'

const clamp = (v: number, low = 0, high = 1) => Math.min(high, Math.max(low, v))
const smooth = (from: number, to: number, v: number) => {
  const t = clamp((v - from) / (to - from))
  return t * t * (3 - 2 * t)
}
const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2)

/** Bilangan acak yang urutannya selalu sama, supaya pencarannya bisa diatur dan diuji. */
function random(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
}

const toRgb = (hex: string): Rgb => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as Rgb

const palette = data.colors.map(toRgb)

function preparePieces(): Piece[] {
  const next = random(26)
  return data.logos.flatMap(({ width, height, pieces }, logo) =>
    pieces.map(({ z, d, s }): Piece => {
      const shapes = s as Shape[]
      const ring = shapes[0]!.p[0]!
      const count = ring.length / 2
      let [x, y] = [0, 0]
      for (let i = 0; i < ring.length; i += 2) {
        x += ring[i]! / count
        y += ring[i + 1]! / count
      }
      const local = shapes.map((shape): Shape => ({
        ...shape,
        p: shape.p.map((r) => r.map((v, i) => v - (i % 2 ? y : x))),
        g: shape.g?.map((v, i) => (i % 3 === 2 ? v : v - (i % 3 === 1 ? y : x))),
      }))
      const corners: number[] = []
      for (let i = 0; i < count; i++) {
        const at = (k: number) => {
          const j = ((k + count) % count) * 2
          return [ring[j]!, ring[j + 1]!] as const
        }
        const [a, b, c] = [at(i - 1), at(i), at(i + 1)]
        const turn = Math.atan2(c[1] - b[1], c[0] - b[0]) - Math.atan2(b[1] - a[1], b[0] - a[0])
        if (Math.abs(Math.atan2(Math.sin(turn), Math.cos(turn))) > 0.5) corners.push(i)
      }
      const angle = Math.atan2(y - height / 2, x - width / 2) + (next() - 0.5) * 1.6
      const reach = 0.14 + next() * 0.42
      const [ax, ay, az] = [next() - 0.5, next() - 0.5, next() - 0.5]
      const length = Math.hypot(ax, ay, az)
      return {
        logo,
        shapes: local,
        layer: z,
        depth: d,
        x: x - width / 2,
        y: y - height / 2,
        corners,
        radius: Math.max(...local[0]!.p[0]!.map(Math.abs)) * 1.42,
        scatter: [Math.cos(angle) * reach, Math.sin(angle) * reach, next() * 1.3 - 0.75],
        axis: [ax / length, ay / length, az / length],
        spin: 1.5 + next() * 3.5,
        delay: next(),
        order: 0,
        amount: 0,
      }
    }),
  )
}

/** Putaran sebesar `angle` pada sumbu, dikalikan putaran logo `b` (matriks 3 x 3). */
function rotate([x, y, z]: Rgb, angle: number, b: number[], out: number[]) {
  const c = Math.cos(angle)
  const s = Math.sin(angle)
  const t = 1 - c
  const row = (r: number, p: number, q: number, v: number) => {
    for (let k = 0; k < 3; k++) out[r + k] = p * b[k]! + q * b[3 + k]! + v * b[6 + k]!
  }
  row(0, t * x * x + c, t * x * y - s * z, t * x * z + s * y)
  row(3, t * x * y + s * z, t * y * y + c, t * y * z - s * x)
  row(6, t * x * z - s * y, t * y * z + s * x, t * z * z + c)
}

const mix = (a: Rgb, b: Rgb, t: number) => a.map((v, i) => v + (b[i]! - v) * t) as Rgb
const css = (color: Rgb) => `rgb(${color.map(Math.round).join(' ')})`

let prepared: Piece[] | undefined

/** Menghitung kepingan sekali saja. Dipisah supaya bisa dikerjakan lebih dulu saat senggang. */
export function prepareLogos() {
  prepared ??= preparePieces()
}

/** Menjalankan animasi. Mengembalikan fungsi untuk menghentikan dan membersihkannya. */
export function startLogoStage() {
  const canvas = document.querySelector<HTMLCanvasElement>('[data-panggung]')
  const images = [...document.querySelectorAll<HTMLElement>('[data-logo]')]
  const hero = document.getElementById('beranda')
  const end = document.querySelector<HTMLElement>('[data-akhir-panggung]')
  const pen = canvas?.getContext('2d')
  if (!canvas || !pen || !hero || !end || images.length === 0) return

  const stop = new AbortController()
  const { signal } = stop
  prepareLogos()
  const pieces = prepared!.filter(({ logo }) =>
    images.some((image) => image.dataset.logo === String(logo)),
  )
  const next = random(7)
  const sparks = Array.from({ length: 34 }, () => ({
    x: next() * 2 - 1,
    y: next() * 2 - 1,
    z: next() * 1.2 - 0.6,
    angle: next() * Math.PI,
    size: next() ** 3,
    speed: 0.2 + next(),
    cyan: next() < 0.3,
  }))

  let homes: Home[] = []
  let [width, height, ratio, quality] = [0, 0, 1, 1]
  let lineColor = ''
  // Warna tiap kepingan, dihitung sekali untuk setiap tingkat kilau supaya frame tetap ringan.
  const SHINE = 24
  const faces = palette.map((color) =>
    Array.from({ length: SHINE + 1 }, (_, i) => css(mix(color, [255, 255, 255], i / SHINE))),
  )
  let sides = faces
  let [frame, last, time, slow, frames] = [0, 0, 0, 0, 0]
  let [half, skip] = [false, false]
  let [pressed, press, scroll, pointerX, pointerY, tiltX, tiltY] = [false, 0, 0, 0, 0, 0, 0]
  let endTop = 0
  let titleBottom = 0
  const title = hero.querySelector('h1')

  function measure() {
    width = canvas!.clientWidth
    height = canvas!.clientHeight
    ratio = Math.max(
      Math.min(1, devicePixelRatio),
      Math.min(devicePixelRatio, width < 768 ? 1.25 : 1.75) * quality,
    )
    canvas!.width = Math.round(width * ratio)
    canvas!.height = Math.round(height * ratio)
    homes = []
    for (const image of images) {
      const box = image.getBoundingClientRect()
      const logo = Number(image.dataset.logo)
      homes[logo] = {
        x: box.left + box.width / 2,
        y: box.top + scrollY + box.height / 2,
        scale: box.width / data.logos[logo]!.width,
      }
    }
    endTop = end!.offsetTop
    titleBottom = (title?.getBoundingClientRect().bottom ?? 0) + scrollY
  }

  function readTheme() {
    lineColor = getComputedStyle(document.documentElement).getPropertyValue('--color-teks').trim()
    const line = toRgb(lineColor)
    sides = palette.map((color) =>
      Array.from({ length: SHINE + 1 }, (_, i) =>
        css(mix(mix(color, [255, 255, 255], i / SHINE), line, 0.12)),
      ),
    )
  }

  /** Logo dibongkar lalu dipasang lagi terus-menerus: 0 = utuh, 1 = terpencar penuh. */
  function loop(t: number) {
    const phase = t % LOOP
    return phase < 2.6 ? clamp((phase - 0.5) / 1.5) : 1 - clamp((phase - 2.6) / 2.4)
  }

  const matrix: number[] = []
  const front: number[] = []
  const back: number[] = []
  /** Menggambar jalur yang sedang aktif dengan warna dan kepekatan tertentu. */
  function stroke(color: string, alpha: number, thickness = 1) {
    pen!.globalAlpha = alpha
    pen!.strokeStyle = color
    pen!.lineWidth = thickness
    pen!.stroke()
  }

  function draw() {
    const page = scroll / height
    const wire = smooth(0.2, 0.75, page)
    const ending = smooth(endTop - height, endTop - height * 0.25, scroll)
    const amount = Math.max(loop(time), press, smooth(0.02, 0.7, page)) * (1 - 0.4 * wire)
    const spread = amount * (1 - ending)
    const focal = Math.max(width, height) * 1.5
    const reach = Math.max(width, height * 0.8)
    const awake = smooth(0.4, 2.5, time)
    // Di layar sempit teks dan kepingan lebih berdempetan, jadi garisnya lebih samar.
    const wireAlpha = width < 768 ? 0.22 : 0.36

    pen!.setTransform(ratio, 0, 0, ratio, 0, 0)
    pen!.clearRect(0, 0, width, height)
    pen!.lineJoin = 'round'
    pen!.lineCap = 'round'

    for (const spark of sparks) {
      const push = 1 + press * 0.5
      const z = focal / (focal - spark.z * focal * 0.5)
      const x =
        width / 2 + (((spark.x + time * 0.008 * spark.speed + 1) % 2) - 1) * width * 0.6 * push * z
      const y = height / 2 + spark.y * height * 0.6 * push * z
      const size = (2 + spark.size * 46) * (0.6 + spread)
      const dx = Math.cos(spark.angle) * size
      const dy = Math.sin(spark.angle) * size
      const glow = 0.12 + 0.3 * (0.5 + 0.5 * Math.sin(time * spark.speed + spark.angle * 9))
      pen!.beginPath()
      pen!.moveTo(x - dx, y - dy)
      pen!.lineTo(x + dx, y + dy)
      stroke(spark.cyan ? CYAN : lineColor, glow * awake)
    }

    const rotations = homes.map((_, logo) => {
      const side = logo ? -1 : 1
      const calm = awake * (1 - 0.3 * wire)
      const ry =
        (Math.sin(time * 0.45 + logo) * 0.42 * side + tiltX * 0.35 + wire * 0.5 * side) * calm
      const rx = (Math.sin(time * 0.31 + logo * 2) * 0.16 - tiltY * 0.25) * calm
      const [cy, sy, cx, sx] = [Math.cos(ry), Math.sin(ry), Math.cos(rx), Math.sin(rx)]
      return [cy, 0, sy, sx * sy, cx, -sx * cy, -cx * sy, sx, cx * cy]
    })

    for (const piece of pieces) {
      piece.amount = ease(clamp(spread * (1 + STAGGER) - STAGGER * piece.delay))
      const { scale } = homes[piece.logo]!
      // Saat utuh, urutan gambar mengikuti lapisan logo. Saat terpencar, mengikuti jaraknya.
      piece.order = piece.scatter[2] * reach * piece.amount + piece.layer * scale * 6
    }
    pieces.sort((a, b) => a.order - b.order)

    for (const piece of pieces) {
      const home = homes[piece.logo]!
      const r = rotations[piece.logo]!
      const { amount: e, depth, layer } = piece
      const k = home.scale
      const drift = Math.sin(time * 0.6 + piece.delay * 20) * 14 * e
      const x = home.x + (r[0]! * piece.x + r[2]! * layer) * k + piece.scatter[0] * reach * e
      const y =
        home.y +
        (r[3]! * piece.x + r[4]! * piece.y + r[5]! * layer) * k +
        piece.scatter[1] * reach * e +
        drift
      const z =
        (r[6]! * piece.x + r[7]! * piece.y + r[8]! * layer) * k +
        piece.scatter[2] * focal * 0.45 * e
      const turn = piece.spin * e + time * 0.25 * e * (piece.delay > 0.5 ? 1 : -1)
      rotate(piece.axis, turn, r, matrix)
      const [m0, m1, m2, m3, m4, m5, m6, m7, m8] = matrix as [
        number,
        number,
        number,
        number,
        number,
        number,
        number,
        number,
        number,
      ]
      const middleX = width / 2
      const middleY = height / 2
      const project = (px: number, py: number, pz: number, out: number[], i: number) => {
        const s = focal / Math.max(focal * 0.25, focal - z - (m6 * px + m7 * py + m8 * pz) * k)
        out[i] = middleX + (x + (m0 * px + m1 * py + m2 * pz) * k - middleX) * s
        out[i + 1] = middleY + (y + (m3 * px + m4 * py + m5 * pz) * k - middleY) * s
      }
      const near = focal / Math.max(focal * 0.25, focal - z)

      // Di belakang judul, kepingan tinggal garis tipis supaya judulnya tetap mudah dibaca.
      const screenY = middleY + (y - middleY) * near
      const edge = titleBottom - scroll
      const size = 60 * near
      const screenX = middleX + (x - middleX) * near
      const margin = (piece.radius + depth) * k * near * 1.2 + 4
      if (
        screenX < -margin ||
        screenX > width + margin ||
        screenY < -margin ||
        screenY > height + margin
      )
        continue
      const ghost = Math.max(
        wire,
        (1 - smooth(edge - size * 0.2, edge + size, screenY)) * smooth(0, 0.2, e),
      )

      // Cahaya datang dari kiri atas. Kepingan yang menghadap cahaya berkilau sesaat.
      const facing = Math.abs(m2 * -0.45 + m5 * -0.5 + m8 * 0.74)
      const glint = Math.round(facing ** 14 * e * 0.55 * SHINE)
      const shown = m8 >= 0
      const outline = Math.max(ghost * wireAlpha, e * 0.35)

      piece.shapes.forEach((shape, index) => {
        // Rincian di atas kepingan tidak terlihat dari belakang.
        if (index > 0 && !shown) return
        const alpha = (shape.a ?? 1) * (1 - ghost * 0.94)
        const fill = shape.f === undefined ? undefined : faces[shape.f]![glint]!
        const solid = index === 0 && depth > 0 && !shape.o
        const ring = shape.p[0]!

        if (solid) {
          for (let i = 0; i < ring.length; i += 2) {
            project(ring[i]!, ring[i + 1]!, 0, front, i)
            project(ring[i]!, ring[i + 1]!, -depth, back, i)
          }
          pen!.beginPath()
          for (let i = 0; i < ring.length; i += 2) {
            const j = (i + 2) % ring.length
            pen!.moveTo(front[i]!, front[i + 1]!)
            pen!.lineTo(front[j]!, front[j + 1]!)
            pen!.lineTo(back[j]!, back[j + 1]!)
            pen!.lineTo(back[i]!, back[i + 1]!)
            pen!.closePath()
          }
          // Sisi samping digambar bersama sisi belakang, lalu ditutup sisi depan.
          pen!.globalAlpha = alpha * 0.55
          pen!.fillStyle = sides[shape.f!]![glint]!
          if (e > 0.01 || Math.abs(m2) > 0.02) pen!.fill('nonzero')
          if (outline > 0.01) {
            pen!.beginPath()
            trace(shown ? back : front, ring.length)
            for (const corner of piece.corners) {
              pen!.moveTo(front[corner * 2]!, front[corner * 2 + 1]!)
              pen!.lineTo(back[corner * 2]!, back[corner * 2 + 1]!)
            }
            stroke(lineColor, outline * 0.6)
          }
        }

        pen!.beginPath()
        for (const points of shape.p) {
          for (let i = 0; i < points.length; i += 2)
            project(points[i]!, points[i + 1]!, solid && !shown ? -depth : 0, front, i)
          trace(front, points.length, Boolean(shape.o))
        }
        if (fill) {
          if (shape.g) {
            const [ax, ay, ac, bx, by, bc] = shape.g as [
              number,
              number,
              number,
              number,
              number,
              number,
            ]
            project(ax, ay, 0, back, 0)
            project(bx, by, 0, back, 2)
            const gradient = pen!.createLinearGradient(back[0]!, back[1]!, back[2]!, back[3]!)
            gradient.addColorStop(0, faces[ac]![glint]!)
            gradient.addColorStop(1, faces[bc]![glint]!)
            pen!.fillStyle = gradient
          } else pen!.fillStyle = fill
          pen!.globalAlpha = alpha
          pen!.fill('evenodd')
          // Menutup celah halus antarkepingan saat logo utuh.
          if (solid && e < 0.02 && ghost < 0.02) {
            pen!.strokeStyle = pen!.fillStyle
            pen!.lineWidth = 0.7
            pen!.stroke()
          }
        }
        if (shape.s !== undefined) {
          const alphaLine = Math.max(alpha, ghost * 0.2)
          stroke(faces[shape.s]![0]!, alphaLine, Math.max(0.5, shape.w! * k * near))
        }
        if (index === 0 && outline > 0.01 && !shape.o) stroke(lineColor, outline)
      })
    }
  }

  function trace(points: number[], length: number, open = false) {
    pen!.moveTo(points[0]!, points[1]!)
    for (let i = 2; i < length; i += 2) pen!.lineTo(points[i]!, points[i + 1]!)
    if (!open) pen!.closePath()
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
    scroll += (scrollY - scroll) * blend(9)
    press += ((pressed ? 1 : 0) - press) * blend(pressed ? 5 : 1.6)
    tiltX += (pointerX - tiltX) * blend(3)
    tiltY += (pointerY - tiltY) * blend(3)
    draw()
    // Gambar diam baru disembunyikan setelah kepingannya tergambar di tempat yang sama.
    document.documentElement.dataset.panggungHidup ??= ''

    // Di perangkat lambat, ketajaman gambar diturunkan dulu. Jika masih berat, gambar dibuat
    // setengah laju supaya halaman tetap ringan disentuh dan digulir.
    if (half) return
    slow += step > 24 ? 1 : 0
    if (++frames === 12) {
      if (slow > 5) {
        if (quality < 1) half = true
        quality = 0.6
        measure()
      }
      ;[slow, frames] = [0, 0]
    }
  }

  function wake() {
    if (frame || !visible()) return
    canvas!.style.visibility = ''
    last = performance.now()
    scroll = scrollY
    frame = requestAnimationFrame(tick)
  }

  readTheme()
  measure()

  const resize = new ResizeObserver(() => {
    measure()
    if (!frame) draw()
  })
  resize.observe(hero)
  resize.observe(canvas)
  const listen = (target: EventTarget, name: string, run: (event: PointerEvent) => void) =>
    target.addEventListener(name, run as EventListener, { signal, passive: true })
  listen(window, 'scroll', wake)
  listen(document, 'visibilitychange', wake)
  listen(document, 'tema', () => {
    readTheme()
    draw()
  })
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
  wake()

  return () => {
    stop.abort()
    resize.disconnect()
    cancelAnimationFrame(frame)
    delete document.documentElement.dataset.panggungHidup
  }
}
