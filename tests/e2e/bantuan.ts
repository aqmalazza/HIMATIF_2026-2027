import { expect, type Page } from '@playwright/test'

/**
 * Melewati tirai pembuka. Mesin uji tidak punya kartu grafis, jadi tirainya tidak pernah terbuka
 * sendiri. Tombolnya ditekan lewat kode supaya tidak menunggu tombol itu tampil.
 */
export async function skipOpening(page: Page) {
  await page.locator('[data-pembuka][data-siap]').waitFor({ state: 'attached' })
  await page.locator('[data-lewati]').dispatchEvent('click')
  await expect(page.locator('.pembuka')).toBeHidden()
}

/** Membuka landing page sampai isinya bisa diklik dan digulir. */
export async function openPage(page: Page, options?: Parameters<Page['goto']>[1]) {
  await page.goto('/', options)
  await skipOpening(page)
}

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
