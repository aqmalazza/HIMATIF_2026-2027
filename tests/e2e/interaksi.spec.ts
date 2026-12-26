import { expect, test } from '@playwright/test'
import { openPage, showMenu } from './bantuan'

test('T-06 semua tautan di halaman punya tujuan', async ({ page, request }) => {
  await openPage(page)
  const hrefs = await page
    .locator('a[href]')
    .evaluateAll((all) => [...new Set(all.map((link) => link.getAttribute('href')!))])
  expect(hrefs.length).toBeGreaterThan(5)
  for (const href of hrefs) {
    if (href.startsWith('#')) await expect(page.locator(href), href).toHaveCount(1)
    else if (href.startsWith('/')) expect((await request.get(href)).status(), href).toBe(200)
    else expect(href).toMatch(/^(https:\/\/|mailto:)/)
  }
})

test('alamat yang tidak ada menampilkan halaman 404 dengan tautan pulang', async ({ page }) => {
  const response = await page.goto('/tidak-ada')
  expect(response?.status()).toBe(404)
  await page.getByRole('link', { name: 'Kembali ke beranda' }).click()
  await expect(page).toHaveURL('/')
})

test('LP-01 tautan menu menuju section, judul tidak tertutup, dan menu ditandai', async ({
  page,
}) => {
  await openPage(page)
  await showMenu(page)
  const link = page.getByRole('banner').getByRole('link', { name: 'Pengurus' })
  await link.click()
  await expect(link).toHaveAttribute('aria-current', 'true')

  const heading = page.locator('#pengurus h2')
  await expect(heading).toBeInViewport({ ratio: 1 })
  const navbar = await page.getByRole('banner').boundingBox()
  await expect
    .poll(async () => (await heading.boundingBox())!.y)
    .toBeGreaterThanOrEqual(navbar!.y + navbar!.height)
})

test('LP-01 memilih tautan di menu HP menutup menu, dan halaman belakang tidak bergeser', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 640 })
  await openPage(page)
  await showMenu(page)
  const position = await page.evaluate(() => window.scrollY)
  await page.getByRole('button', { name: 'Menu' }).click()
  const menu = page.getByRole('dialog')
  await expect(menu).toBeVisible()

  await page.mouse.move(180, 500)
  await page.mouse.wheel(0, 800)
  await page.waitForTimeout(300)
  expect(await page.evaluate(() => window.scrollY)).toBe(position)

  await menu.getByRole('link', { name: 'Pengurus' }).click()
  await expect(menu).toBeHidden()
  await expect(page.locator('#pengurus h2')).toBeInViewport({ ratio: 1 })
})

test('LP-08 kartu pengurus bisa dibuka dengan Enter', async ({ page }) => {
  await openPage(page)
  const cards = page.locator('#pengurus details')
  // Aktif lagi otomatis setelah kutipan pengurus diisi. Susunan kartunya selalu diuji di tests/unit.
  test.skip((await cards.count()) === 0, 'Belum ada kutipan atau media sosial pengurus.')
  const card = cards.first()
  await card.locator('summary').focus()
  await page.keyboard.press('Enter')
  await expect(card).toHaveAttribute('open')
})

test.describe('tanpa JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('isi semua section tetap terbaca', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('.pembuka')).toBeHidden()
    for (const photo of await page.locator('#galeri li').all()) await expect(photo).toBeAttached()
    await expect(page.getByRole('navigation', { name: 'Menu utama' })).toHaveCSS('opacity', '1')
    for (const heading of await page.locator('h1, h2').all()) await expect(heading).toBeVisible()
    await expect(page.locator('#kegiatan')).toContainText(
      /\d+ hari|Sedang berlangsung|Belum ada kegiatan terjadwal/,
    )
  })
})
