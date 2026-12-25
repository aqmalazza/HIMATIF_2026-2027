import { expect, type Page } from '@playwright/test'

/** Menu di header baru muncul mulai section Program kerja, jadi halaman digulir dulu ke sana. */
export async function showMenu(page: Page) {
  await page
    .locator('#program-kerja')
    .evaluate((section) => section.scrollIntoView({ behavior: 'instant' }))
  const header = page.getByRole('banner')
  await expect(header).not.toHaveAttribute('data-ringkas')
  // Diklik saat masih memudar masuk, Playwright mencoba ulang sambil menggulir halaman.
  const menu = header.locator('.menu-utama, .tombol-menu').filter({ visible: true })
  await expect(menu).toHaveCSS('opacity', '1')
}
