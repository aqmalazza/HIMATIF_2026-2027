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
  const alive = (page: Page) =>
    expect(page.locator('html')).toHaveAttribute('data-panggung-hidup', '')
  const logo = (page: Page) => page.locator('[data-logo]').first()

  /** Menghitung berapa kali kartu grafis disuruh menggambar. */
  async function countDraws(page: Page) {
    await page.addInitScript(() => {
      Object.assign(window, { draws: 0 })
      const { drawElements } = WebGL2RenderingContext.prototype
      WebGL2RenderingContext.prototype.drawElements = function (...all) {
        ;(window as unknown as { draws: number }).draws++
        drawElements.apply(this, all)
      }
    })
    return () => page.evaluate(() => (window as unknown as { draws: number }).draws)
  }

  /** Sidik gambar kanvas, dibaca di frame yang sama setelah mesin menggambar. */
  const print = (page: Page) =>
    page.locator('[data-panggung]').evaluate(
      (el) =>
        new Promise((done) => {
          requestAnimationFrame(() => done((el as HTMLCanvasElement).toDataURL()))
        }),
    )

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

  test('dibongkar pasang di HP, lalu berhenti setelah dilewati', async ({ page }) => {
    const draws = await countDraws(page)
    await page.goto('/')
    await alive(page)
    // Gambar logo diam diganti kepingan di kanvas.
    await expect(logo(page)).toHaveCSS('opacity', '0')
    const before = await print(page)
    await expect.poll(() => print(page)).not.toBe(before)
    await expect(page.locator('html')).toHaveAttribute('data-fase', 'bongkar', { timeout: 15000 })

    // Mesin tidak boleh memakan baterai saat panggungnya sudah tidak terlihat.
    await page.locator('#layanan').scrollIntoViewIfNeeded()
    await expect(page.locator('[data-panggung]')).toBeHidden()
    const after = await draws()
    await page.waitForTimeout(400)
    expect(await draws()).toBe(after)

    await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }))
    await expect.poll(draws).toBeGreaterThan(after)
  })

  /** Meniru peramban yang kartu grafisnya mati: WebGL ditolak, kanvas biasa tetap bisa dipakai. */
  const disableGpu = (page: Page) =>
    page.addInitScript(() => {
      const { getContext } = HTMLCanvasElement.prototype
      HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string) {
        return type === '2d' ? getContext.call(this, type) : null
      } as typeof getContext
    })

  test('tanpa kartu grafis, rekaman bongkar pasangnya yang diputar', async ({
    page,
    browserName,
  }) => {
    await disableGpu(page)
    const recording = page.waitForResponse(/himatif-malam.*avif/)
    await page.goto('/')
    const supported = await page.evaluate(
      (src) => {
        const image = Object.assign(new Image(), { src })
        return image.decode().then(
          () => true,
          () => false,
        )
      },
      (await recording).url(),
    )
    test.skip(!supported && browserName === 'webkit', 'WebKit di mesin ini tidak mengenal AVIF.')
    await alive(page)
    await expect(logo(page)).toHaveCSS('opacity', '0')
    const stage = page.locator('[data-rekaman]')
    await expect(stage.locator('img')).toHaveCount(2)
    // Letaknya persis di tempat gambar logo yang digantikannya.
    for (const index of [0, 1]) {
      const [film, still] = await Promise.all([
        stage.locator('img').nth(index).boundingBox(),
        page.locator('[data-logo]').nth(index).boundingBox(),
      ])
      expect(Math.abs(film!.x + film!.width / 2 - still!.x - still!.width / 2)).toBeLessThan(6)
      expect(Math.abs(film!.y + film!.height / 2 - still!.y - still!.height / 2)).toBeLessThan(6)
    }
    // Gambarnya benar-benar bergerak. Isi lain yang ikut bergerak disembunyikan dulu.
    await page.evaluate(() => {
      for (const el of document.querySelectorAll<HTMLElement>('.log, h1'))
        el.style.visibility = 'hidden'
    })
    const before = await stage.screenshot()
    await expect.poll(async () => before.equals(await stage.screenshot())).toBe(false)

    // Rekaman tema lain menggantikannya tanpa berhenti.
    await page.getByRole('button', { name: /tema/i }).click()
    await expect(stage.locator('img').first()).toHaveAttribute('src', /himatif-cerah/)
    await alive(page)

    // Rekamannya ikut berhenti setelah panggungnya terlewati.
    await page.locator('#layanan').scrollIntoViewIfNeeded()
    await expect(stage).toBeHidden()
    await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }))
    await expect(stage).toBeVisible()
  })

  test('tanpa kartu grafis dan rekaman, kedua logo berayun sebagai gambar', async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))
    await disableGpu(page)
    await page.route(/\.avif/, (route) => route.abort())
    await page.goto('/')
    await expect(page.locator('html')).toHaveAttribute('data-datar', '')
    await expect(page.locator('html')).not.toHaveAttribute('data-panggung-hidup')
    await expect(logo(page)).toHaveCSS('animation-name', 'ayun')
    await expect(logo(page)).toHaveCSS('opacity', '1')
    expect(errors).toEqual([])
  })

  test('pulih setelah kartu grafis diambil sistem', async ({ page }) => {
    await page.goto('/')
    await alive(page)
    await page.locator('[data-panggung]').evaluate((el) => {
      const extension = (el as HTMLCanvasElement)
        .getContext('webgl2')!
        .getExtension('WEBGL_lose_context')!
      Object.assign(window, { restore: () => extension.restoreContext() })
      extension.loseContext()
    })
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
  expect(images.filter((url) => /butiran/.test(url))).toEqual([])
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
