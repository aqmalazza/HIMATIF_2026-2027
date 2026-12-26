import { expect, test } from '@playwright/test'
import { openPage, showMenu } from './bantuan'

test.describe('LP-01 menu HP', () => {
  test.use({ viewport: { width: 360, height: 640 } })

  test('T-05 Esc menutup menu dan fokus kembali ke tombol menu', async ({ page }) => {
    await openPage(page)
    await showMenu(page)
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
    await openPage(page)
    await showMenu(page)
    await page.getByRole('button', { name: 'Menu' }).click()
    await page.getByRole('button', { name: 'Tutup' }).click()
    await expect(page.getByRole('dialog')).toBeHidden()
  })
})

test('LP-01 menu tetap muncul saat halaman digulir begitu dibuka', async ({ page }) => {
  // Laporan posisi ditahan, jadi posisi awal dan posisi setelah digulir sampai bersamaan.
  await page.addInitScript(() => {
    const held = new Map<IntersectionObserver, [() => void, IntersectionObserverEntry[]]>()
    const Native = window.IntersectionObserver
    window.IntersectionObserver = class extends Native {
      constructor(run: IntersectionObserverCallback, options?: IntersectionObserverInit) {
        super((entries, self) => {
          const all = [...(held.get(self)?.[1] ?? []), ...entries]
          held.set(self, [() => run(all, self), all])
        }, options)
      }
    }
    Object.assign(window, { held })
  })
  type Held = Map<unknown, [() => void, { isIntersecting: boolean }[]]>
  const heldBy = (both: boolean) =>
    page.waitForFunction((both) => {
      // Pengamat header adalah yang pernah melaporkan "terlihat", lalu "tidak terlihat".
      const { held } = window as unknown as { held: Held }
      return [...held.values()].some(
        ([, all]) => all[0]!.isIntersecting && (!both || !all.at(-1)!.isIntersecting),
      )
    }, both)
  await openPage(page)
  await heldBy(false)
  await page
    .locator('#program-kerja')
    .evaluate((section) => section.scrollIntoView({ behavior: 'instant' }))
  await heldBy(true)
  await page.waitForTimeout(300)
  await page.evaluate(() => {
    const { held } = window as unknown as { held: Held }
    for (const [run] of held.values()) run()
  })
  await expect(page.getByRole('banner')).not.toHaveAttribute('data-ringkas')
})

test('LP-01 menu tersembunyi di hero dan muncul mulai Program kerja', async ({ page }) => {
  await openPage(page)
  const header = page.getByRole('banner')
  const menu = header.getByRole('navigation', { name: 'Menu utama' })
  await expect(menu).toHaveCSS('opacity', '0')
  for (const logo of await header.locator('img').all()) await expect(logo).toBeVisible()
  await expect(header.getByRole('button', { name: 'Ganti tema' })).toBeVisible()

  // Pengguna keyboard tetap bisa memakai menunya dari awal halaman.
  await menu.getByRole('link').first().focus()
  await page.keyboard.press('Tab')
  await expect(menu).toHaveCSS('opacity', '1')

  await showMenu(page)
  await expect(menu).toHaveCSS('opacity', '1')
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }))
  await page.mouse.click(5, 300)
  await expect(menu).toHaveCSS('opacity', '0')
})

test('LP-01 di HP, kedua logo dan nama lengkap tetap tampil bersama tombol menu', async ({
  page,
}) => {
  await openPage(page)
  const header = page.getByRole('banner')
  for (const width of [320, 360, 390, 430]) {
    await page.setViewportSize({ width, height: 700 })
    await showMenu(page)
    await expect(header.locator('img')).toHaveCount(2)
    for (const logo of await header.locator('img').all()) await expect(logo).toBeVisible()
    const cut = await header
      .locator('.nama-himpunan')
      .evaluate((el) => el.scrollWidth > el.clientWidth || el.scrollHeight > el.clientHeight + 1)
    expect(cut, `nama terpotong di lebar ${width}`).toBe(false)
  }
})

test('navbar tetap terlihat dan muat di setiap lebar layar', async ({ page }) => {
  for (const width of [360, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 640 })
    await openPage(page)
    await page.evaluate(() => window.scrollTo({ top: 9999, behavior: 'instant' }))
    await expect(page.getByRole('banner')).toBeInViewport()
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    )
    expect(overflow, `lebar ${width}`).toBeLessThanOrEqual(0)
  }
})
