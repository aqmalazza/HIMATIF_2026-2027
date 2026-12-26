import { expect, test, type Page } from '@playwright/test'

// Tidak membutuhkan database, jadi berjalan juga di susunan yang dirilis: Nginx, HTTPS, dan Safari.

test('AMN-10 dashboard tanpa sesi diarahkan ke login di alamat yang sama', async ({ request }) => {
  const response = await request.get('/dashboard/akun', { maxRedirects: 0 })
  expect(response.status()).toBe(307)
  expect(response.headers()['location']).toBe('/asup?ke=%2Fdashboard%2Fakun')
})

test('AMN-14 login tidak masuk mesin pencari dan tidak disimpan tembolok', async ({ request }) => {
  const headers = (await request.get('/asup')).headers()
  expect(headers['x-robots-tag']).toBe('noindex, nofollow')
  expect(headers['cache-control']).toContain('no-store')
  expect(headers).not.toHaveProperty('set-cookie')
  expect(await (await request.get('/sitemap.xml')).text()).not.toMatch(/asup|dashboard/)
})

/** Tulisan yang terang berarti bidangnya gelap. */
const isDark = (page: Page, selector: string) =>
  page.locator(selector).evaluate((element) => {
    const channels = getComputedStyle(element)
      .color.match(/[\d.]+/g)!
      .slice(0, 3)
    return channels.reduce((total, channel) => total + Number(channel), 0) > 382
  })

test('MSK-02 kartu login selalu kebalikan tema halaman', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => message.type() === 'error' && errors.push(message.text()))
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/asup')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Masuk')
  for (const dark of [true, false, true]) {
    await expect.poll(() => isDark(page, 'body')).toBe(dark)
    await expect.poll(() => isDark(page, 'aside')).toBe(!dark)
    await page.getByRole('button', { name: 'Ganti tema cerah atau malam' }).click()
  }
  expect(errors).toEqual([])
})
