import { expect, test, type Page } from '@playwright/test'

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

test('isi yang dianimasikan tampil penuh setelah di-scroll', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' })
  await expect(page.locator(cards).first()).toHaveCSS('opacity', '0')

  await page.locator('#layanan').scrollIntoViewIfNeeded()
  for (const card of await page.locator(cards).all()) await expect(card).toHaveCSS('opacity', '1')
})

test('lompat lewat menu tidak meninggalkan isi yang tersembunyi', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' })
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

/** Sidik gambar kanvas, untuk mengetahui apakah gambarnya berubah. */
const canvasPrint = (page: Page) =>
  page.locator('[data-panggung]').evaluate((el) => (el as HTMLCanvasElement).toDataURL())

test('LP-02 kedua logo dibongkar pasang di HP, lalu berhenti setelah dilewati', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 640 })
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('data-panggung-hidup', '')
  // Gambar logo diam diganti kepingan di kanvas.
  await expect(page.locator('[data-logo]').first()).toBeHidden()
  const before = await canvasPrint(page)
  await expect.poll(() => canvasPrint(page)).not.toBe(before)

  // Mesin tidak boleh memakan baterai saat panggungnya sudah tidak terlihat.
  await page.locator('#layanan').scrollIntoViewIfNeeded()
  await expect(page.locator('[data-panggung]')).toBeHidden()
  const after = await canvasPrint(page)
  await page.waitForTimeout(300)
  expect(await canvasPrint(page)).toBe(after)
})

test.describe('prefers-reduced-motion', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } })

  test('tidak ada animasi, semua isi langsung tampil', async ({ page }) => {
    const names = await recordAnimations(page)
    await page.goto('/', { waitUntil: 'networkidle' })
    const items = await page
      .locator('main li, .hero-kata')
      .evaluateAll((all) =>
        all.map((item) => getComputedStyle(item)).map((s) => s.opacity + s.transform),
      )
    expect(items.length).toBeGreaterThan(0)
    expect(items.filter((style) => style !== '1none')).toEqual([])
    expect(await names()).toEqual([])
    // Logo tampil utuh sebagai gambar biasa.
    for (const logo of await page.locator('[data-logo]').all()) await expect(logo).toBeVisible()
  })
})
