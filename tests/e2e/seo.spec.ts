import { expect, test } from '@playwright/test'

// Sama dengan APP_URL saat pengujian, lihat playwright.config.ts.
const appUrl = 'https://contoh.kampus.ac.id'

test('ikon situs terpasang dan bisa dibuka', async ({ page, request }) => {
  await page.goto('/')
  const icons = await page
    .locator('link[rel="icon"], link[rel="apple-touch-icon"]')
    .evaluateAll((all) => all.map((link) => link.getAttribute('href')!))
  expect(icons.length).toBe(3)
  for (const icon of icons) {
    const response = await request.get(icon)
    expect(response.status(), icon).toBe(200)
    expect(response.headers()['content-type'], icon).toMatch(/^image\//)
  }
})

test('data bagikan memuat judul, deskripsi, dan gambar', async ({ page, request }) => {
  await page.goto('/')
  const meta = (name: string) =>
    page.locator(`meta[property="${name}"], meta[name="${name}"]`).getAttribute('content')
  for (const name of ['og:title', 'og:description', 'og:image:alt', 'twitter:title'])
    expect(await meta(name), name).toBeTruthy()
  expect(await meta('twitter:card')).toBe('summary_large_image')
  expect(await meta('og:image:width')).toBe('1200')
  expect(await meta('og:image:height')).toBe('630')

  const image = new URL((await meta('og:image'))!)
  expect(image.origin).toBe(appUrl)
  const response = await request.get(image.pathname + image.search)
  expect(response.headers()['content-type']).toBe('image/png')
})

test('alamat kanonik, robots.txt, dan sitemap.xml memakai APP_URL', async ({ page, request }) => {
  await page.goto('/')
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', appUrl)
  const robots = await (await request.get('/robots.txt')).text()
  expect(robots).toContain(`Sitemap: ${appUrl}/sitemap.xml`)
  const sitemap = await (await request.get('/sitemap.xml')).text()
  expect(sitemap).toContain(`<loc>${appUrl}/</loc>`)
})

test('halaman 404 tidak masuk mesin pencari', async ({ page }) => {
  await page.goto('/tidak-ada')
  await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute('content', /noindex/)
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(0)
})
