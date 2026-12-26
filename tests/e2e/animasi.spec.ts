import { expect, test, type Page } from '@playwright/test'
import { openPage, showMenu, skipOpening } from './bantuan'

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
  await openPage(page, { waitUntil: 'networkidle' })
  await expect(page.locator(cards).first()).toHaveCSS('opacity', '0')

  await page.locator('#layanan').scrollIntoViewIfNeeded()
  for (const card of await page.locator(cards).all()) await expect(card).toHaveCSS('opacity', '1')
})

test('lompat lewat menu tidak meninggalkan isi yang tersembunyi', async ({ page }) => {
  await openPage(page, { waitUntil: 'networkidle' })
  await showMenu(page)
  await page.getByRole('banner').getByRole('link', { name: 'Layanan' }).click()
  await expect(page.locator(cards).last()).toHaveCSS('opacity', '1')
  await page.locator('#program-kerja').scrollIntoViewIfNeeded()
  await expect(page.locator('#program-kerja li').last()).toHaveCSS('opacity', '1')
})

test('semua isi terlihat saat halaman dicetak', async ({ page }) => {
  await openPage(page, { waitUntil: 'networkidle' })
  await page.emulateMedia({ media: 'print' })
  for (const card of await page.locator('main li, .kartu-pengurus').all())
    await expect(card).toHaveCSS('opacity', '1')
})

test.describe('LP-02 panggung kedua logo', () => {
  test.use({ viewport: { width: 360, height: 640 } })
  // Tanpa kartu grafis sungguhan, animasinya digambar prosesor dan berjalan lebih lambat.
  test.slow()

  const alive = (page: Page) =>
    expect(html(page)).toHaveAttribute('data-panggung', '', { timeout: 20000 })
  const curtain = (page: Page) => page.locator('.pembuka')
  const logo = (page: Page) => page.locator('[data-logo]').first()
  const scrollToTop = (page: Page) => page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }))

  /** Menghitung gambar kepingan, dan gambar rangka garis yang hanya ada selama logonya terbongkar. */
  async function countDraws(page: Page) {
    await page.addInitScript(() => {
      const draws = { shards: 0, frame: 0 }
      Object.assign(window, { draws })
      const { drawElements, drawArrays } = WebGL2RenderingContext.prototype
      WebGL2RenderingContext.prototype.drawElements = function (...all) {
        draws.shards++
        drawElements.apply(this, all)
      }
      WebGL2RenderingContext.prototype.drawArrays = function (...all) {
        draws.frame++
        drawArrays.apply(this, all)
      }
    })
    type Draws = { shards: number; frame: number }
    const read = () => page.evaluate(() => (window as unknown as { draws: Draws }).draws)
    /** Gambar baru selama sepertiga detik. */
    return async () => {
      const before = await read()
      await page.waitForTimeout(350)
      const after = await read()
      return { shards: after.shards - before.shards, frame: after.frame - before.frame }
    }
  }
  type Counter = Awaited<ReturnType<typeof countDraws>>

  const whole = (draws: Counter) =>
    expect
      .poll(
        async () => {
          const { shards, frame } = await draws()
          return shards > 0 && frame === 0
        },
        { message: 'logo terpasang utuh', timeout: 20000 },
      )
      .toBe(true)
  const broken = (draws: Counter) =>
    expect
      .poll(async () => (await draws()).frame, { message: 'logo terbongkar', timeout: 20000 })
      .toBeGreaterThan(0)

  /** Meniru kartu grafis yang mati sampai window.gpu diisi. Kanvas biasa tetap bisa dipakai. */
  const withoutGpu = (page: Page) =>
    page.addInitScript(() => {
      const { getContext } = HTMLCanvasElement.prototype
      HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string) {
        return type === '2d' || 'gpu' in window ? getContext.call(this, type) : null
      } as typeof getContext
    })
  const turnOnGpu = (page: Page) => page.evaluate(() => Object.assign(window, { gpu: true }))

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

  test('tirai terbuka saat animasi siap, logo terbongkar saat digulir, dan berhenti setelah dilewati', async ({
    page,
  }) => {
    const draws = await countDraws(page)
    await page.goto('/')
    await expect(curtain(page)).toBeVisible()
    await alive(page)
    await expect(curtain(page)).toBeHidden()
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

  test('menahan klik melempar seluruh isi layar, dan melepasnya mengembalikan semuanya', async ({
    page,
  }) => {
    const draws = await countDraws(page)
    await page.goto('/')
    await alive(page)
    await whole(draws)
    /** Banyaknya benda yang sedang terlempar di dalam `place`. */
    const thrown = (place: string) =>
      page.locator(`${place} [data-hempas][style*="transform"]`).count()

    await page.mouse.move(180, 250)
    await page.mouse.down()
    await expect(html(page)).toHaveAttribute('data-ledakan', '', { timeout: 20000 })
    await broken(draws)
    // Bukan hanya logonya: header, setiap huruf judul, dan log di latar ikut terlempar.
    await expect.poll(() => thrown('header'), { timeout: 20000 }).toBeGreaterThan(3)
    expect(await thrown('h1')).toBe(await page.locator('h1 [data-hempas]').count())
    expect(await thrown('.log')).toBeGreaterThan(3)

    await page.mouse.up()
    await expect(html(page)).not.toHaveAttribute('data-ledakan', { timeout: 20000 })
    expect(await thrown('body')).toBe(0)
    await whole(draws)
  })

  test('tanpa kartu grafis, tirai bertahan sampai kartunya siap', async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))
    await withoutGpu(page)
    await page.goto('/')
    await expect(page.getByRole('button', { name: 'Lanjut tanpa animasi' })).toBeVisible()
    await expect(curtain(page)).toBeVisible()

    // Halaman di balik tirai tidak ikut bergulir.
    await page.mouse.move(180, 300)
    await page.mouse.wheel(0, 600)
    await page.waitForTimeout(400)
    expect(await page.evaluate(() => scrollY)).toBe(0)

    // Begitu kartunya siap, tirainya terbuka tanpa memuat ulang halaman.
    await turnOnGpu(page)
    await alive(page)
    await expect(curtain(page)).toBeHidden()
    expect(errors).toEqual([])
  })

  test('pengunjung bisa melanjutkan tanpa animasi', async ({ page }) => {
    await withoutGpu(page)
    await page.goto('/')
    await page.getByRole('button', { name: 'Lanjut tanpa animasi' }).click()
    await expect(curtain(page)).toBeHidden()
    await expect(logo(page)).toHaveCSS('opacity', '1')
    await page.locator('#layanan').scrollIntoViewIfNeeded()
    await expect(page.locator(cards).first()).toHaveCSS('opacity', '1')

    // Animasinya menyusul diam-diam jika kartu grafisnya siap kemudian.
    await scrollToTop(page)
    await turnOnGpu(page)
    await alive(page)
    await expect(curtain(page)).toBeHidden()
  })

  test('tombol Tab membuka tirai supaya fokusnya terlihat', async ({ page }) => {
    await withoutGpu(page)
    await page.goto('/')
    await page.locator('[data-pembuka][data-siap]').waitFor({ state: 'attached' })
    await page.getByRole('banner').getByRole('link').first().focus()
    await expect(curtain(page)).toBeHidden()
  })

  test('logo diam tampil saat kartu grafis diambil sistem, lalu animasinya pulih', async ({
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
    await expect(html(page)).not.toHaveAttribute('data-panggung')
    await expect(logo(page)).toHaveCSS('opacity', '1')
    // Tirainya hanya tampil sekali, tidak menutup halaman yang sedang dibaca.
    await expect(curtain(page)).toBeHidden()
    await page.evaluate(() => (window as unknown as { restore: () => void }).restore())
    await alive(page)
    await expect(logo(page)).toHaveCSS('opacity', '0')
  })
})

test('teks berjalan melaju saat digulir dan selalu berhenti utuh di tengah layar', async ({
  page,
}) => {
  for (const [width, height] of [
    [320, 568],
    [768, 1024],
    [1366, 768],
    [1920, 1080],
  ] as const) {
    await page.setViewportSize({ width, height })
    await openPage(page, { waitUntil: 'networkidle' })
    const word = page.locator('[data-tinta]')
    /** Jarak tengah teks ke tengah layar. */
    const offset = () =>
      word.evaluate((el) => {
        const { left, right } = el.getBoundingClientRect()
        return Math.abs((left + right - document.documentElement.clientWidth) / 2)
      })
    await word.evaluate((el) => el.scrollIntoView({ block: 'end', behavior: 'instant' }))
    // Digulir lagi sedikit, supaya teksnya sedang bergeser saat mulai diukur.
    await page.evaluate(() => scrollBy({ top: innerHeight / 3, behavior: 'instant' }))
    await expect.poll(offset, { message: `lebar ${width}` }).toBeGreaterThan(8)
    await expect.poll(offset, { message: `lebar ${width}` }).toBeLessThan(1)
    await expect(word).toBeInViewport({ ratio: 1 })
    // Salinan di sebelahnya tidak ikut mengintip di tepi layar.
    for (const copy of await page.locator('.ulangan[aria-hidden="true"] > span').all())
      await expect(copy).not.toBeInViewport()
  }
})

test('galeri: satu foto memenuhi layar, lalu ketujuh fotonya tampil bersama', async ({ page }) => {
  await openPage(page, { waitUntil: 'networkidle' })
  const photos = page.locator('#galeri li')
  test.skip((await photos.count()) === 0, 'Galeri belum diisi.')
  /** Menggulir ke titik tertentu di sepanjang galeri: 0 = baru memenuhi layar, 1 = selesai. */
  const scrollTo = (share: number) =>
    page.locator('#galeri').evaluate((section, share) => {
      const { offsetTop, offsetHeight } = section as HTMLElement
      window.scrollTo({
        top: offsetTop + (offsetHeight - innerHeight) * share,
        behavior: 'instant',
      })
    }, share)

  await scrollTo(0)
  // Posisi gulir dibulatkan ke piksel, jadi boleh kurang sedikit.
  await expect(photos.first()).toBeInViewport({ ratio: 0.99 })
  for (const photo of (await photos.all()).slice(1)) await expect(photo).not.toBeInViewport()

  await scrollTo(1)
  for (const photo of await photos.all()) await expect(photo).toBeInViewport()
  for (const sentence of await page.locator('[data-kalimat]').all())
    await expect(sentence).toBeAttached()
})

test('LP-08 kartu pengurus rebah lalu tegak saat digulir', async ({ page }) => {
  await openPage(page, { waitUntil: 'networkidle' })
  const cards = page.locator('.kartu-pengurus')
  test.skip((await cards.count()) === 0, 'Pengurus belum diisi.')
  const first = cards.first()
  await expect(first).toHaveCSS('opacity', '0')
  await expect(first).toHaveCSS('transform', /matrix3d/)

  for (const card of await cards.all()) {
    await card.evaluate((el) =>
      el.parentElement!.scrollIntoView({ behavior: 'instant', block: 'start' }),
    )
    await expect(card).toHaveCSS('opacity', '1')
    await expect(card).toHaveCSS('transform', /^(none|matrix\(1, 0, 0, 1, 0, 0\))$/)
  }
  await expect(page.locator('[data-huruf-judul]').last()).toHaveCSS('opacity', '1')
})

test('Visi Misi: gambar di sampingnya berganti sesuai langkah yang dibaca', async ({ page }) => {
  for (const [width, height] of [
    [360, 640],
    [1366, 768],
  ] as const) {
    await page.setViewportSize({ width, height })
    await openPage(page, { waitUntil: 'networkidle' })
    const steps = await page.locator('[data-langkah]').all()
    expect(steps.length).toBeGreaterThan(1)
    for (const [index, step] of steps.entries()) {
      await step.evaluate((el) => {
        const { top, height } = el.getBoundingClientRect()
        scrollBy({ top: top + (height - innerHeight) / 2, behavior: 'instant' })
      })
      await expect(page.locator('.visi-lambang').nth(index)).toHaveCSS('opacity', '1')
      await expect(page.locator('.visi-label > span > span').nth(index)).toBeInViewport()
      await expect(step.locator('h3')).toBeInViewport({ ratio: 1 })
      await expect(step.locator('[data-baca]')).toHaveCSS('--baca', '1')
    }
  }
})

test('LP-05 semua program lewat di layar, sebanyak apa pun jumlahnya', async ({ page }) => {
  for (const [width, height] of [
    [360, 640],
    [1366, 768],
  ] as const) {
    await page.setViewportSize({ width, height })
    await openPage(page, { waitUntil: 'networkidle' })
    const section = page.locator('#program-kerja')
    const cards = await section.locator('li').all()
    test.skip(cards.length === 0, 'Program kerja belum diisi.')
    // Selama digulir, layarnya tertahan dan setiap kartu lewat dalam keadaan terbuka penuh.
    for (const [index, card] of cards.entries()) {
      await section.evaluate((el, index) => {
        const cards = [...el.querySelectorAll('li')]
        const track = el.querySelector('[data-jalur]')!
        const { offsetLeft, offsetWidth } = cards[index]!
        const share =
          (offsetLeft + offsetWidth / 2 - innerWidth * 0.4) / (track.scrollWidth - innerWidth)
        // Setelah kartunya habis, sisa gulirnya dipakai section Kegiatan yang masuk dari kanan.
        const next = document.querySelector<HTMLElement>('#kegiatan')!
        const entry = next.offsetHeight - next.querySelector<HTMLElement>('.bidang')!.offsetHeight
        const length = (el as HTMLElement).offsetHeight - innerHeight - entry
        const top = el.getBoundingClientRect().top + scrollY + length * Math.min(1, share)
        scrollTo({ top, behavior: 'instant' })
      }, index)
      await expect(card.locator('h3')).toBeInViewport({ ratio: 0.95 })
      await expect(card.locator('[data-teks]')).toHaveCSS('opacity', '1')
      await expect(card.locator('.program-gambar')).toHaveCSS('--buka', '1')
    }
    // Section Kegiatan menutup layar dari kanan, lalu tepat berada di tempatnya.
    const agenda = page.locator('#kegiatan .kegiatan-layar')
    const left = () => agenda.evaluate((el) => Math.round(el.getBoundingClientRect().left))
    await scrollInside(page, '#program-kerja', 1)
    await expect.poll(left).toBe(0)
    await page.evaluate(() => scrollBy({ top: -innerWidth / 2, behavior: 'instant' }))
    await expect.poll(left).toBeGreaterThan(width * 0.4)
    // Selama masuk, temanya sama dengan seluruh halaman.
    const background = (selector: string) =>
      page
        .locator(selector)
        .evaluate((el) => getComputedStyle(el).getPropertyValue('--color-latar'))
    expect(await background('.kegiatan-layar')).toBe(await background('html'))
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    )
    // Tautan di ujungnya bisa dicapai dengan keyboard tanpa menggeser jalurnya.
    await openPage(page, { waitUntil: 'networkidle' })
    await page.keyboard.press('Tab')
    await section.getByRole('link').focus()
    await expect(section.getByRole('link')).toBeInViewport({ ratio: 1 })
    expect(await section.locator('[data-layar]').evaluate((el) => el.scrollLeft)).toBe(0)
  }
})

/** Menggulir sampai bagian `share` (0 sampai 1) dari panjang gulir sebuah panggung. */
const scrollInside = (page: Page, selector: string, share: number) =>
  page.locator(selector).evaluate((el, share) => {
    const { top, height } = el.getBoundingClientRect()
    scrollTo({ top: scrollY + top + (height - innerHeight) * share, behavior: 'instant' })
  }, share)

test('LP-07 setiap karya terlihat utuh sebelum ditutupi karya berikutnya', async ({ page }) => {
  for (const [width, height] of [
    [360, 640],
    [1366, 768],
  ] as const) {
    await page.setViewportSize({ width, height })
    await openPage(page, { waitUntil: 'networkidle' })
    const sheets = await page.locator('[data-karya]').all()
    test.skip(sheets.length === 0, 'Karya belum diisi.')
    for (const [index, sheet] of sheets.entries()) {
      // Tepat saat lembarnya berhenti di bawah header, sebelum yang berikutnya naik.
      await page.locator('.karya').evaluate((list, index) => {
        const place = list.children[0] as HTMLElement
        const rest = parseFloat(getComputedStyle(place).top)
        const top = scrollY + list.getBoundingClientRect().top + index * place.offsetHeight - rest
        scrollTo({ top, behavior: 'instant' })
      }, index)
      const article = sheet.locator('.karya-lembar')
      await expect(article).toHaveCSS('--buka', '1')
      await expect(article).toBeInViewport({ ratio: 0.97 })
      // Letaknya dibulatkan ke piksel, jadi boleh kurang sedikit.
      await expect(sheet.locator('h3')).toBeInViewport({ ratio: 0.99 })
      const { cut } = await article.evaluate((el) => ({ cut: el.scrollHeight - el.clientHeight }))
      expect(cut, `karya ${index + 1} di lebar ${width}`).toBeLessThanOrEqual(1)
    }
  }
})

test('LP-10 pita berita berputar, terurai, lalu kartunya tersusun utuh di satu layar', async ({
  page,
}) => {
  for (const [width, height] of [
    [360, 640],
    [1366, 768],
  ] as const) {
    await page.setViewportSize({ width, height })
    await openPage(page, { waitUntil: 'networkidle' })
    const cards = page.locator('[data-kisi] > li')
    test.skip((await cards.count()) === 0, 'Berita belum diisi.')
    const band = page.locator('.berita-irisan:not([data-terbang])').filter({ visible: true })

    await scrollInside(page, '[data-berita]', 0)
    await expect(band.first()).toHaveCSS('transform', /matrix3d/)
    await expect(cards.first()).toHaveCSS('opacity', '0')
    await expect(page.locator('#berita h2')).toBeInViewport()

    await scrollInside(page, '[data-berita]', 1)
    await expect(band).toHaveCount(0)
    for (const card of await cards.all()) {
      await expect(card).toHaveCSS('opacity', '1')
      await expect(card).toBeInViewport({ ratio: 1 })
      await expect(card.locator('.berita-teks')).toHaveCSS('opacity', '1')
      await expect(card.locator('h3')).toBeInViewport({ ratio: 1 })
    }
  }
  // Tautan berita yang dipilih dengan keyboard selalu tampil di susunan akhirnya.
  const link = page.locator('[data-kisi] a').first()
  test.skip((await link.count()) === 0, 'Belum ada berita yang punya tautan.')
  const title = page.locator('[data-kisi] h3', { has: page.locator('a') }).first()
  await scrollInside(page, '[data-berita]', 0)
  await page.keyboard.press('Tab')
  await link.focus()
  await expect(link).toBeFocused()
  await expect(title).toBeInViewport({ ratio: 1 })
  await expect(page.locator('[data-kisi] > li').first()).toHaveCSS('opacity', '1')

  // Setelah itu halamannya digulir biasa: daftarnya tepat di bawah panggung dan langsung terlihat.
  const older = page.locator('#berita-sebelumnya')
  test.skip((await older.count()) === 0, 'Belum ada berita yang lebih lama.')
  await scrollInside(page, '[data-berita]', 1)
  await page.evaluate(() => scrollBy({ top: innerHeight / 2, behavior: 'instant' }))
  const places = await page.evaluate(() =>
    ['[data-berita]', '#berita-sebelumnya'].map((selector) =>
      document.querySelector(selector)!.getBoundingClientRect(),
    ),
  )
  expect(places[1]!.top).toBeCloseTo(places[0]!.bottom, 0)
  await expect(older.locator('li').first()).toHaveCSS('opacity', '1')
})

test('LP-12 kata raksasa di footer tersibak oleh kursor lalu merapat lagi', async ({ page }) => {
  await openPage(page, { waitUntil: 'networkidle' })
  await page.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }))
  const word = page.locator('[data-kata-garis]')
  /** Geseran terjauh dari semua garisnya, dalam piksel. */
  const spread = () =>
    word.evaluate((el) =>
      Math.max(
        ...[...el.children].map((line) =>
          Math.abs(Number(getComputedStyle(line).getPropertyValue('--geser'))),
        ),
      ),
    )
  await expect.poll(spread).toBeLessThan(1)
  const box = (await word.boundingBox())!
  const y = Math.min(box.y + box.height / 2, page.viewportSize()!.height - 20)
  await page.mouse.move(200, y)
  await page.mouse.move(900, y, { steps: 12 })
  await expect.poll(spread, { intervals: [50] }).toBeGreaterThan(10)
  await expect.poll(spread).toBeLessThan(1)
})

test('halaman yang dimuat ulang mulai lagi dari atas, tautan langsung tidak', async ({ page }) => {
  const position = () => page.evaluate(() => scrollY)
  await openPage(page, { waitUntil: 'networkidle' })
  await page.evaluate(() => scrollTo({ top: innerHeight * 3, behavior: 'instant' }))
  await page.reload({ waitUntil: 'networkidle' })
  await skipOpening(page)
  expect(await position()).toBe(0)

  await page.goto('about:blank')
  await page.goto('/#kegiatan', { waitUntil: 'networkidle' })
  await skipOpening(page)
  expect(await position()).toBeGreaterThan(1000)
  // Section di atasnya baru disusun setelah halaman tampil, tetapi tujuannya tidak boleh bergeser.
  await expect(page.locator('#layanan[data-tersusun]')).toBeAttached()
  await expect
    .poll(() => page.locator('#kegiatan').evaluate((el) => el.getBoundingClientRect().top))
    .toBeLessThan(120)
  await expect(page.locator('#kegiatan h2')).toBeInViewport()
  await page.reload({ waitUntil: 'networkidle' })
  await skipOpening(page)
  expect(await position()).toBe(0)
})

test('gulir roda mouse dihaluskan dan berhenti di tempat yang benar', async ({ page }) => {
  await openPage(page, { waitUntil: 'networkidle' })
  await expect(html(page)).toHaveClass(/lenis/)
  await page.evaluate(() => {
    const places: number[] = []
    Object.assign(window, { places })
    addEventListener('scroll', () => places.push(scrollY))
  })
  await page.mouse.move(400, 300)
  await page.mouse.wheel(0, 400)
  // Satu putaran roda menempuh 0,85 kali jaraknya, sama dengan referensi.
  const position = () => page.evaluate(() => Math.round(scrollY))
  await expect.poll(position).toBe(340)
  const places = await page.evaluate(() => (window as unknown as { places: number[] }).places)
  expect(places.length).toBeGreaterThan(3)
  expect(places.toSorted((a, b) => a - b)).toEqual(places)
  // Browser tidak boleh menggeser halaman lagi setelah gulirnya berhenti.
  await page.waitForTimeout(1000)
  expect(await position()).toBe(340)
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
      .locator('main li, .huruf-hero, .kartu-pengurus, [data-huruf-judul]')
      .evaluateAll((all) =>
        all.map((item) => getComputedStyle(item)).map((s) => s.opacity + s.transform),
      )
    expect(items.length).toBeGreaterThan(0)
    expect(items.filter((style) => style !== '1none')).toEqual([])
    expect(await names()).toEqual([])
    await expect(page.locator('.pembuka')).toBeHidden()
    // Logo tampil utuh sebagai gambar biasa.
    for (const logo of await page.locator('[data-logo]').all())
      await expect(logo).toHaveCSS('opacity', '1')
  })
})
