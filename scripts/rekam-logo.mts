/*
 * Merekam animasi bongkar pasang logo dari mesin 3D-nya, untuk perangkat tanpa kartu grafis.
 * Jalankan ulang jika logo atau geraknya berubah, di komputer yang punya kartu grafis. Butuh
 * avifenc dari https://github.com/AOMediaCodec/libavif/releases. Setelah situsnya menyala:
 * node scripts/rekam-logo.mts http://localhost:3000 <letak avifenc>
 */
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { chromium } from '@playwright/test'

const [url, avifenc] = process.argv.slice(2)
if (!url || !avifenc) throw new Error('Pemakaian: node scripts/rekam-logo.mts <alamat> <avifenc>')

const target = resolve('src/features/landing/logo-stage/rekaman')
// LOGO sama dengan recording.ts. LOOP dan APART sama dengan engine.ts.
const [SIZE, LOGO, FPS, LOOP, APART] = [720, 0.46, 30, 18, 3.2]

const browser = await chromium.launch({
  channel: 'chromium',
  args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu'],
})

async function record(logo: number, theme: 'malam' | 'cerah') {
  const page = await browser.newPage({
    viewport: { width: 800, height: 800 },
    deviceScaleFactor: 1.5,
  })
  // Jamnya dikendalikan sendiri, jadi laju rekaman tidak bergantung pada kecepatan komputer.
  await page.addInitScript(() => {
    const native = window.requestAnimationFrame.bind(window)
    let queue: FrameRequestCallback[] = []
    let [manual, now, id] = [false, 0, 1e6]
    window.requestAnimationFrame = (run) => {
      if (!manual) return native(run)
      queue.push(run)
      return ++id
    }
    Object.assign(window, {
      // Selesai setelah mesin menjadwalkan bingkai pertamanya di antrean ini.
      hold: async () => {
        manual = true
        now = performance.now()
        while (!queue.length) await new Promise((done) => setTimeout(done, 20))
      },
      tick: () => {
        now += 1000 / 60
        const batch = queue
        queue = []
        for (const run of batch) run(now)
      },
    })
  })
  await page.addInitScript((theme) => localStorage.setItem('tema', theme), theme)
  await page.goto(url!)
  await page.waitForFunction(() => 'panggungHidup' in document.documentElement.dataset)
  if (await page.evaluate(() => 'datar' in document.documentElement.dataset))
    throw new Error('Kartu grafis di komputer ini tidak terpakai, jadi mesin 3D-nya tidak jalan.')
  // Satu logo di tengah bingkai. Logo lain dan judulnya disingkirkan jauh ke luar layar.
  await page.evaluate(
    ([logo, width]) => {
      const box = document.querySelector('.panggung')!.getBoundingClientRect()
      for (const image of document.querySelectorAll<HTMLElement>('[data-logo]')) {
        const mine = Number(image.dataset.logo) === logo
        const height = (width! * image.offsetHeight) / image.offsetWidth
        Object.assign(image.style, {
          translate: 'none',
          right: 'auto',
          bottom: 'auto',
          width: `${width}px`,
          left: `${mine ? 400 - box.left - width! / 2 : -9000}px`,
          top: `${400 - box.top - height / 2}px`,
        })
      }
      document.querySelector('h1')!.style.translate = '0 -9000px'
      document.getElementById('beranda')!.style.height = '799px'
    },
    [logo, 800 * LOGO],
  )
  await page.waitForTimeout(400)
  await page.evaluate(
    async ([size, apart, loop]) => {
      const { hold, tick } = window as unknown as { hold: () => Promise<void>; tick: () => void }
      const canvas = document.querySelector<HTMLCanvasElement>('[data-panggung]')!
      const phase = () => document.documentElement.dataset.fase
      await hold()
      // Dicari detik saat logo mulai dibongkar, lalu dimajukan ke awal putaran berikutnya.
      while (phase() !== 'pasang') tick()
      while (phase() !== 'utuh') tick()
      while (phase() !== 'bongkar') tick()
      for (let i = 0; i < Math.round((loop! - apart!) * 60); i++) tick()
      const small = document.createElement('canvas')
      small.width = small.height = size!
      const pen = small.getContext('2d')!
      pen.imageSmoothingQuality = 'high'
      const frame = () => {
        tick()
        tick()
        pen.globalCompositeOperation = 'copy'
        pen.drawImage(canvas, 0, 0, size!, size!)
        // Kepingan yang sampai di tepi bingkai menghilang perlahan, tidak terpotong.
        pen.globalCompositeOperation = 'destination-in'
        for (const [x, y] of [
          [size!, 0],
          [0, size!],
        ] as const) {
          const fade = pen.createLinearGradient(0, 0, x, y)
          for (const [at, alpha] of [
            [0, 0],
            [0.02, 0],
            [0.14, 1],
            [0.86, 1],
            [0.98, 0],
            [1, 0],
          ] as const)
            fade.addColorStop(at, `rgb(0 0 0 / ${alpha})`)
          pen.fillStyle = fade
          pen.fillRect(0, 0, size!, size!)
        }
        return small.toDataURL('image/png').slice(22)
      }
      Object.assign(window, { frame })
    },
    [SIZE, APART, LOOP],
  )
  const folder = mkdtempSync(join(tmpdir(), 'rekam-'))
  for (let i = 0; i < FPS * LOOP; i++) {
    const png = await page.evaluate(() => (window as unknown as { frame: () => string }).frame())
    writeFileSync(join(folder, `${String(i).padStart(4, '0')}.png`), png, 'base64')
  }
  await page.close()
  return { folder, file: join(target, `${logo ? 'kabinet' : 'himatif'}-${theme}.avif`) }
}

const results = []
for (const theme of ['malam', 'cerah'] as const)
  results.push(...(await Promise.all([record(0, theme), record(1, theme)])))
await browser.close()

for (const { folder, file } of results) {
  // Warna yang sudah dikalikan transparansinya membuat berkasnya tinggal seperempatnya.
  const options = '-s 5 -j 3 -y 420 -q 30 --qalpha 30 --premultiply --fps'.split(' ')
  execFileSync(resolve(avifenc), [...options, String(FPS), ...readdirSync(folder).sort(), file], {
    cwd: folder,
    stdio: 'ignore',
  })
  rmSync(folder, { recursive: true })
  console.log(`${file}: ${Math.round(statSync(file).size / 1024)} KB`)
}
