import { expect, test, type Page } from '@playwright/test'
import { showMenu } from './bantuan'

/** Mencatat nama semua animasi CSS yang berjalan sejak halaman mulai dibuka. */
async function recordAnimations(page: Page) {
  await page.addInitScript(() => {
    const names: string[] = []
    Object.assign(window, { names })
    document.addEventListener('animationstart', (event) => names.push(event.animationName))
  })
  return () => page.evaluate(() => (window as unknown as { names: string[] }).names)
}

const cards = '#layanan li'
const html = (page: Page) => page.locator('html')

test('isi yang dianimasikan tampil penuh setelah di-scroll', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' })
  await expect(page.locator(cards).first()).toHaveCSS('opacity', '0')

  await page.locator('#layanan').scrollIntoViewIfNeeded()
  for (const card of await page.locator(cards).all()) await expect(card).toHaveCSS('opacity', '1')
})

test('lompat lewat menu tidak meninggalkan isi yang tersembunyi', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' })
  await showMenu(page)
  await page.getByRole('banner').getByRole('link', { name: 'Layanan' }).click()
  await expect(page.locator(cards).last()).toHaveCSS('opacity', '1')
  await page.locator('#program-kerja').scrollIntoViewIfNeeded()
  await expect(page.locator('#program-kerja li').last()).toHaveCSS('opacity', '1')
})

test('semua isi terlihat saat halaman dicetak', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' })
  await page.emulateMedia({ media: 'print' })
  for (const card of await page.locator('main li').all())
    await expect(card).toHaveCSS('opacity', '1')
})

test.describe('LP-02 panggung kedua logo', () => {
  test.use({ viewport: { width: 360, height: 640 } })
  // Tanpa kartu grafis sungguhan, animasinya digambar prosesor dan berjalan lebih lambat.
  test.slow()

  const alive = (page: Page) =>
    expect(html(page)).toHaveAttribute('data-panggung', 'hidup', { timeout: 20000 })
  const logo = (page: Page) => page.locator('[data-logo]').first()
  const scrollToTop = (page: Page) => page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }))

  /** Menghitung gambar kepingan, dan gambar debu yang hanya ada selama logonya terbongkar. */
  async function countDraws(page: Page) {
    await page.addInitScript(() => {
      const draws = { shards: 0, dust: 0 }
      Object.assign(window, { draws })
      const { drawElements, drawArrays } = WebGL2RenderingContext.prototype
      WebGL2RenderingContext.prototype.drawElements = function (...all) {
        draws.shards++
        drawElements.apply(this, all)
      }
      WebGL2RenderingContext.prototype.drawArrays = function (...all) {
        if (all[0] === this.POINTS) draws.dust++
        drawArrays.apply(this, all)
      }
    })
    type Draws = { shards: number; dust: number }
    const read = () => page.evaluate(() => (window as unknown as { draws: Draws }).draws)
    /** Gambar baru selama sepertiga detik. */
    return async () => {
      const before = await read()
      await page.waitForTimeout(350)
      const after = await read()
      return { shards: after.shards - before.shards, dust: after.dust - before.dust }
    }
  }
  type Counter = Awaited<ReturnType<typeof countDraws>>

  const whole = (draws: Counter) =>
    expect
      .poll(
        async () => {
          const { shards, dust } = await draws()
          return shards > 0 && dust === 0
        },
        { message: 'logo terpasang utuh', timeout: 20000 },
      )
      .toBe(true)
  const broken = (draws: Counter) =>
    expect
      .poll(async () => (await draws()).dust, { message: 'logo terbongkar', timeout: 20000 })
      .toBeGreaterThan(0)

  test.beforeEach(async ({ page, browserName }) => {
    // Mesin uji tidak punya kartu grafis, jadi syarat itu dilepas khusus untuk pengujian ini.
    await page.addInitScript(() => {
      const { getContext } = HTMLCanvasElement.prototype
      HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string) {
        return getContext.call(this, type)
      } as typeof getContext
      const prototype = WebGL2RenderingContext.prototype
      const getExtension = prototype.getExtension as (name: string) => unknown
      Object.assign(prototype, {
        getExtension(this: WebGL2RenderingContext, name: string) {
          return name === 'WEBGL_debug_renderer_info' ? null : getExtension.call(this, name)
        },
      })
    })
    // WebKit di mesin uji tidak selalu punya WebGL. Chromium harus selalu punya.
    const supported = await page.evaluate(() =>
      Boolean(document.createElement('canvas').getContext('webgl2')),
    )
    test.skip(!supported && browserName === 'webkit', 'WebKit di mesin ini tidak punya WebGL.')
  })

  test('terpasang saat dibuka, terbongkar saat digulir, dan berhenti setelah dilewati', async ({
    page,
  }) => {
    const draws = await countDraws(page)
    await page.goto('/')
    await alive(page)
    // Gambar logo diam diganti kepingan di kanvas.
    await expect(logo(page)).toHaveCSS('opacity', '0')
    await whole(draws)

    await page.evaluate(() => scrollTo({ top: innerHeight * 0.7, behavior: 'instant' }))
    await broken(draws)

    // Tidak boleh memakan baterai saat panggungnya sudah tidak terlihat.
    await page.locator('#layanan').scrollIntoViewIfNeeded()
    await expect(page.locator('[data-kanvas-logo]')).toBeHidden()
    expect((await draws()).shards).toBe(0)

    await scrollToTop(page)
    await whole(draws)
  })

  test('menahan klik meledakkan logo, dan melepasnya memasangnya lagi', async ({ page }) => {
    const draws = await countDraws(page)
    await page.goto('/')
    await alive(page)
    await whole(draws)

    await page.mouse.move(180, 250)
    await page.mouse.down()
    await expect(html(page)).toHaveAttribute('data-ledakan', '', { timeout: 20000 })
    await broken(draws)

    await page.mouse.up()
    await expect(html(page)).not.toHaveAttribute('data-ledakan')
    await whole(draws)
  })

  test('tanpa kartu grafis, tertahan di status memuat sampai kartunya siap', async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))
    // Meniru kartu grafis yang mati: WebGL ditolak, kanvas biasa tetap bisa dipakai.
    await page.addInitScript(() => {
      const { getContext } = HTMLCanvasElement.prototype
      HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string) {
        return type === '2d' || 'gpu' in window ? getContext.call(this, type) : null
      } as typeof getContext
    })
    await page.goto('/')
    await expect(html(page)).toHaveAttribute('data-panggung', 'tunggu')
    await expect(page.locator('.pemuat')).toBeVisible()
    await expect(logo(page)).toHaveCSS('opacity', '1')

    // Halamannya tetap bisa dibaca dan digulir selama menunggu.
    await page.locator('#layanan').scrollIntoViewIfNeeded()
    await expect(page.locator(cards).first()).toHaveCSS('opacity', '1')
    await scrollToTop(page)
    await expect(html(page)).toHaveAttribute('data-panggung', 'tunggu')

    // Begitu kartunya siap, animasinya tampil tanpa memuat ulang halaman.
    await page.evaluate(() => Object.assign(window, { gpu: true }))
    await alive(page)
    await expect(logo(page)).toHaveCSS('opacity', '0')
    await expect(page.locator('.pemuat')).toHaveCSS('opacity', '0')
    expect(errors).toEqual([])
  })

  test('kembali ke status memuat saat kartu grafis diambil sistem, lalu pulih', async ({
    page,
  }) => {
    await page.goto('/')
    await alive(page)
    await page.locator('[data-kanvas-logo]').evaluate((el) => {
      const extension = (el as HTMLCanvasElement)
        .getContext('webgl2')!
        .getExtension('WEBGL_lose_context')!
      Object.assign(window, { restore: () => extension.restoreContext() })
      extension.loseContext()
    })
    await expect(html(page)).toHaveAttribute('data-panggung', 'muat')
    await expect(logo(page)).toHaveCSS('opacity', '1')
    await page.evaluate(() => (window as unknown as { restore: () => void }).restore())
    await alive(page)
    await expect(logo(page)).toHaveCSS('opacity', '0')
  })
})

test('gulir roda mouse dihaluskan dan berhenti di tempat yang benar', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' })
  await expect(html(page)).toHaveClass(/lenis/)
  await page.evaluate(() => {
    const places: number[] = []
    Object.assign(window, { places })
    addEventListener('scroll', () => places.push(scrollY))
  })
  await page.mouse.move(400, 300)
  await page.mouse.wheel(0, 400)
  // Satu putaran roda menempuh 0,85 kali jaraknya, sama dengan referensi.
  await expect.poll(() => page.evaluate(() => Math.round(scrollY))).toBe(340)
  const places = await page.evaluate(() => (window as unknown as { places: number[] }).places)
  expect(places.length).toBeGreaterThan(3)
  expect(places.toSorted((a, b) => a - b)).toEqual(places)
})

test('butiran latar dibuat kode, bukan berkas gambar', async ({ page }) => {
  const images: string[] = []
  page.on('request', (request) => {
    if (request.resourceType() === 'image') images.push(request.url())
  })
  await page.goto('/', { waitUntil: 'networkidle' })
  await expect(page.locator('.cahaya')).toHaveCSS('background-image', /url\("data:image\/png/)
  expect(images.filter((url) => /butiran|\.avif/.test(url))).toEqual([])
})

test.describe('prefers-reduced-motion', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } })

  test('tidak ada animasi, semua isi langsung tampil', async ({ page }) => {
    const names = await recordAnimations(page)
    await page.goto('/', { waitUntil: 'networkidle' })
    const items = await page
      .locator('main li, .huruf-hero')
      .evaluateAll((all) =>
        all.map((item) => getComputedStyle(item)).map((s) => s.opacity + s.transform),
      )
    expect(items.length).toBeGreaterThan(0)
    expect(items.filter((style) => style !== '1none')).toEqual([])
    expect(await names()).toEqual([])
    // Logo tampil utuh sebagai gambar biasa.
    for (const logo of await page.locator('[data-logo]').all())
      await expect(logo).toHaveCSS('opacity', '1')
  })
})
