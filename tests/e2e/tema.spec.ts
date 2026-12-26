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
  await page.reload()
  await skipOpening(page)
  await expect(html).toHaveAttribute('data-tema', 'cerah')
  expect(await context.cookies()).toEqual([])

  await toggle.click()
  await expect(html).not.toHaveAttribute('data-tema')
})
