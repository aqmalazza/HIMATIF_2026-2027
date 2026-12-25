import { expect, test } from '@playwright/test'

const sectionIds = [
  'beranda',
  'tentang',
  'program-kerja',
  'kegiatan',
  'karya',
  'pengurus',
  'berita',
  'layanan',
]

// Section ini disembunyikan jika datanya kosong (LP-R2).
const optionalIds = ['program-kerja', 'karya', 'pengurus', 'berita']

test('section tampil sesuai urutan, satu h1, dan satu h2 per section', async ({ page }) => {
  await page.goto('/')
  const ids = await page.locator('main > section').evaluateAll((all) => all.map((s) => s.id))
  expect(ids).toEqual(sectionIds.filter((id) => ids.includes(id)))
  for (const id of sectionIds) if (!optionalIds.includes(id)) expect(ids).toContain(id)

  // Menu navbar sama persis dengan section yang tampil.
  const menu = await page
    .getByRole('banner')
    .locator('nav')
    .first()
    .locator('a')
    .evaluateAll((all) => all.map((link) => link.getAttribute('href')))
  expect(menu).toEqual(ids.slice(1).map((id) => `#${id}`))
  await expect(page.locator('h1')).toHaveCount(1)
  for (const id of ids.slice(1)) await expect(page.locator(`#${id} h2`)).toHaveCount(1)
})

test('LP-02 isi hero terlihat tanpa scroll di 360 x 640', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 })
  await page.goto('/')
  const hero = page.locator('#beranda')
  await expect(hero.getByRole('heading', { level: 1 })).toBeInViewport({ ratio: 1 })
  await expect(hero.getByRole('link', { name: 'Kenali Kami' })).toBeInViewport({ ratio: 1 })
  await expect(hero.getByRole('link', { name: 'Lihat Program Kerja' })).toBeInViewport({ ratio: 1 })
})

test('judul 120 karakter dan kata panjang tetap muat di setiap lebar layar', async ({ page }) => {
  await page.goto('/')
  await page.evaluate(() => {
    const title = 'Pertanggungjawaban keberlanjutan '.repeat(4).slice(0, 120)
    for (const el of document.querySelectorAll('main h3, main li p')) el.textContent = title
    const email = document.querySelector('footer a[href^="mailto:"]')
    if (email) email.textContent = `${'himpunan.mahasiswa.'.repeat(4)}@uninus.ac.id`
  })
  for (const width of [360, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 800 })
    const tooWide = await page
      .locator('html, main h3, main li p, footer p')
      .evaluateAll((all) =>
        all.filter((el) => el.scrollWidth > el.clientWidth).map((el) => el.tagName),
      )
    expect(tooWide, `lebar ${width}`).toEqual([])
  }
})
