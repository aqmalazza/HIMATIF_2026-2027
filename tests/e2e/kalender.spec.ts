import { expect, test, type Page } from '@playwright/test'
import { openPage, skipOpening } from './bantuan'

const today = (page: Page) => page.locator('#kegiatan td[aria-current="date"] time')
const month = (page: Page) => page.locator('.kalender-kepala > p')

test('LP-06 hari, minggu, dan bulan di kalender berganti sendiri tepat tengah malam WIB', async ({
  page,
}) => {
  await page.clock.install({ time: new Date('2027-01-31T23:50:00+07:00') })
  // Tirainya tidak dibuka: jam palsu ikut mengganti pengatur frame, dan di WebKit animasi pembukanya
  // kadang tidak maju. Kalender di baliknya tetap berjalan. Tirai diuji di animasi.spec.ts.
  await page.goto('/')
  // Jam baru dihentikan setelah kalendernya hidup dan membaca jam palsu.
  await expect(today(page)).toHaveAttribute('datetime', '2027-01-31')
  await page.clock.pauseAt(new Date('2027-01-31T23:59:59+07:00'))
  await expect(today(page)).toHaveAttribute('datetime', '2027-01-31')
  await expect(month(page)).toHaveText('Januari 2027')
  await expect(page.locator('.hari-ini')).toContainText('Minggu ke-4')

  await page.clock.runFor(1500)
  await expect(today(page)).toHaveAttribute('datetime', '2027-02-01')
  await expect(month(page)).toHaveText('Februari 2027')
  await expect(page.locator('.hari-ini')).toContainText('Senin')
  await expect(page.locator('.hari-ini')).toContainText('Minggu ke-5')
  // Minggu yang sedang berjalan ikut pindah.
  await expect(page.locator('tr[data-minggu-ini] [aria-current="date"]')).toHaveCount(1)
})

test('LP-06 tombol yang dipilih dengan keyboard terlihat walau section-nya belum masuk', async ({
  page,
}) => {
  const next = page.getByRole('button', { name: 'Bulan berikutnya' })
  // Dipilih sebelum animasinya siap, seperti di perangkat yang lambat.
  await page.goto('/')
  await page.keyboard.press('Tab')
  await next.focus()
  await skipOpening(page)
  await expect(page.locator('.kegiatan-layar')).toHaveAttribute('style', /--sisa/)
  await expect(next).toBeInViewport({ ratio: 1 })
  // Dipilih dari atas halaman setelah animasinya siap.
  await next.blur()
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }))
  await expect(next).not.toBeInViewport()
  await page.keyboard.press('Tab')
  await next.focus()
  await expect(next).toBeInViewport({ ratio: 1 })
})

test('LP-06 bulan bisa diganti, dan memilih tanggal menampilkan kegiatannya', async ({ page }) => {
  await openPage(page)
  const now = await month(page).textContent()
  const next = page.getByRole('button', { name: 'Bulan berikutnya' })
  // Section-nya masuk dari kanan, jadi digulir sampai di tempatnya sebelum tombolnya diklik.
  await expect(page.locator('.kegiatan-layar')).toHaveAttribute('style', /--sisa/)
  await page.locator('#kegiatan').evaluate((el) => el.scrollIntoView({ behavior: 'instant' }))
  // Diklik saat kalendernya masih bergerak, Playwright mencoba ulang sambil menggulir halaman, dan
  // section-nya mundur lagi. Jadi ditunggu sampai gerak munculnya selesai.
  const calendar = page.locator('.agenda-kalender')
  await expect(calendar).toHaveAttribute('data-masuk')
  await calendar.evaluate((el) => Promise.all(el.getAnimations().map((move) => move.finished)))
  await expect(next).toBeInViewport({ ratio: 1 })
  await next.click()
  await expect(month(page)).not.toHaveText(now!)
  await page.getByRole('button', { name: 'Hari ini' }).click()
  await expect(month(page)).toHaveText(now!)

  // Cari bulan yang punya kegiatan, paling jauh setahun ke depan.
  const days = page.locator('#kegiatan td button')
  for (let tries = 0; tries < 12 && !(await days.count()); tries++) await next.click()
  test.skip(!(await days.count()), 'Belum ada kegiatan setahun ke depan.')
  const day = days.first()
  const label = (await day.getAttribute('aria-label'))!
  await day.focus()
  await page.keyboard.press('Enter')
  await expect(day).toHaveAttribute('aria-pressed', 'true')
  const list = page.locator('.agenda-daftar')
  const heading = await list.locator('.agenda-judul > span').textContent()
  expect(label.endsWith(heading!), `${label} memuat ${heading}`).toBe(true)
  // Namanya diawali tanggal yang terlihat, supaya bisa dipilih dengan perintah suara.
  expect(label.startsWith((await day.locator('time').textContent())!)).toBe(true)
  for (const title of await list.locator('h3').all())
    expect(label).toContain((await title.textContent())!.replace(' (membuka tab baru)', ''))
  await page.getByRole('button', { name: 'Kembali ke yang terdekat' }).click()
  await expect(day).toHaveAttribute('aria-pressed', 'false')
})
