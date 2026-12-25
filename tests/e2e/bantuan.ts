import { expect, type Page } from '@playwright/test'

/** Menu di header baru muncul mulai section Program kerja, jadi halaman digulir dulu ke sana. */
export async function showMenu(page: Page) {
  await page
    .locator('#program-kerja')
    .evaluate((section) => section.scrollIntoView({ behavior: 'instant' }))
  await expect(page.getByRole('banner')).not.toHaveAttribute('data-ringkas')
}
