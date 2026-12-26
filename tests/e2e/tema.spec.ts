import { expect, test } from '@playwright/test'
import { openPage, skipOpening } from './bantuan'

test('tombol tema mengganti tema dan pilihannya diingat tanpa cookie', async ({
  page,
  context,
}) => {
  await page.setViewportSize({ width: 360, height: 640 })
  await openPage(page)
  const html = page.locator('html')
  const toggle = page.getByRole('banner').getByRole('button', { name: 'Ganti tema' })
  await expect(html).not.toHaveAttribute('data-tema')

  await toggle.click()
  await expect(html).toHaveAttribute('data-tema', 'cerah')
  // Lapisan gangguannya hanya ada selama temanya berganti.
  await expect(page.locator('.gangguan')).toHaveCount(0)
  await page.reload()
  await skipOpening(page)
  await expect(html).toHaveAttribute('data-tema', 'cerah')
  expect(await context.cookies()).toEqual([])

  await toggle.click()
  await expect(html).not.toHaveAttribute('data-tema')
})

test('dengan gerakan minimal, tema langsung berganti tanpa gangguan', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await page.getByRole('banner').getByRole('button', { name: 'Ganti tema' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-tema', 'cerah', { timeout: 300 })
  await expect(page.locator('.gangguan')).toHaveCount(0, { timeout: 1 })
})
