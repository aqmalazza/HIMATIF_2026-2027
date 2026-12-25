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

test('LP-02 animasi pembuka berjalan di HP dan berakhir dengan isi utuh', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 })
  const names = await recordAnimations(page)
  await page.goto('/')

  const steps = ['sudut-bertemu', 'garis-keliling', 'logo-terisi', 'dari-kabur', 'hero-melebar']
  for (const step of steps) await expect.poll(names).toContain(step)
  await expect.poll(() => page.evaluate(() => document.getAnimations().length)).toBe(0)

  await expect(page.locator('.bingkai')).toHaveCount(2)
  await expect(page.locator('.hero-malam')).toHaveCSS('clip-path', 'none')
  const hidden = await page
    .locator('.hero-kata, .hero-tombol, .bingkai-logo')
    .evaluateAll((all) => all.filter((el) => getComputedStyle(el).opacity !== '1').length)
  expect(hidden).toBe(0)
})

test.describe('prefers-reduced-motion', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } })

  test('tidak ada animasi, semua isi langsung tampil', async ({ page }) => {
    const names = await recordAnimations(page)
    await page.goto('/', { waitUntil: 'networkidle' })
    const items = await page
      .locator('main li, .bingkai, .bingkai-logo, .bingkai-sudut, .hero-kata')
      .evaluateAll((all) =>
        all.map((item) => getComputedStyle(item)).map((s) => s.opacity + s.transform),
      )
    expect(items.length).toBeGreaterThan(0)
    expect(items.filter((style) => style !== '1none')).toEqual([])
    expect(await names()).toEqual([])
  })
})
