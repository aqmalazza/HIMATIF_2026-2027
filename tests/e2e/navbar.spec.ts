import { expect, test } from '@playwright/test'

test.describe('LP-01 menu HP', () => {
  test.use({ viewport: { width: 360, height: 640 } })

  test('T-05 Esc menutup menu dan fokus kembali ke tombol menu', async ({ page }) => {
    await page.goto('/')
    const button = page.getByRole('button', { name: 'Menu' })
    const menu = page.getByRole('dialog', { name: 'Menu utama' })

    await button.focus()
    await page.keyboard.press('Enter')
    await expect(menu).toBeVisible()

    await page.keyboard.press('Escape')
    await expect(menu).toBeHidden()
    await expect(button).toBeFocused()
  })

  test('tombol tutup menutup menu', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('button', { name: 'Menu' }).click()
    await page.getByRole('button', { name: 'Tutup' }).click()
    await expect(page.getByRole('dialog')).toBeHidden()
  })
})

test('navbar tetap terlihat dan muat di setiap lebar layar', async ({ page }) => {
  for (const width of [360, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 640 })
    await page.goto('/')
    await page.evaluate(() => window.scrollTo({ top: 9999, behavior: 'instant' }))
    await expect(page.getByRole('banner')).toBeInViewport()
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    )
    expect(overflow, `lebar ${width}`).toBeLessThanOrEqual(0)
  }
})
