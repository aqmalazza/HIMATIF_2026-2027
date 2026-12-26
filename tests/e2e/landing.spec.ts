import { expect, test } from '@playwright/test'

const sectionIds = [
  'beranda',
  'tentang',
  'galeri',
  'pengurus',
  'visi-misi',
  'program-kerja',
  'kegiatan',
  'karya',
  'berita',
  'layanan',
]

// Section ini disembunyikan jika datanya kosong (LP-R2).
const optionalIds = ['galeri', 'program-kerja', 'karya', 'pengurus', 'berita']

test('section tampil sesuai urutan, satu h1, dan satu h2 per section', async ({ page }) => {
  await page.goto('/')
  const ids = await page.locator('main > section').evaluateAll((all) => all.map((s) => s.id))
  expect(ids).toEqual(sectionIds.filter((id) => ids.includes(id)))
  for (const id of sectionIds) if (!optionalIds.includes(id)) expect(ids).toContain(id)

  // Menu navbar sama persis dengan section yang tampil. Galeri hanya pameran foto, tanpa tautan.
  const menu = await page
    .getByRole('banner')
    .locator('nav')
    .first()
    .locator('a')
    .evaluateAll((all) => all.map((link) => link.getAttribute('href')))
  expect(menu).toEqual(
    ids
      .slice(1)
      .filter((id) => id !== 'galeri')
      .map((id) => `#${id}`),
  )
  await expect(page.locator('h1')).toHaveCount(1)
  for (const id of ids.slice(1)) await expect(page.locator(`#${id} h2`)).toHaveCount(1)
})

test('LP-02 dua baris hero masing-masing satu baris dan terlihat tanpa scroll', async ({
  page,
}) => {
  await page.goto('/')
  const title = page.getByRole('heading', { level: 1 })
  await expect(title.locator('> span')).toHaveCount(2)
  for (const [width, height] of [
    [320, 568],
    [360, 640],
    [844, 390],
    [768, 1024],
    [1366, 768],
    [1920, 1080],
  ] as const) {
    await page.setViewportSize({ width, height })
    await expect(title).toBeInViewport({ ratio: 1 })
    const rows = await title.evaluate((el) =>
      [...el.children].map((line) =>
        Math.round(
          line.getBoundingClientRect().height / parseFloat(getComputedStyle(el).lineHeight),
        ),
      ),
    )
    expect(rows, `lebar ${width}`).toEqual([1, 1])
  }
})

test('judul 120 karakter dan kata panjang tetap muat di setiap lebar layar', async ({ page }) => {
  await page.goto('/')
  await page.evaluate(() => {
    const title = 'Pertanggungjawaban keberlanjutan '.repeat(4).slice(0, 120)
    for (const el of document.querySelectorAll('main :is(h3, h4, dt, dd), main li p'))
      el.textContent = title
    const email = document.querySelector('footer a[href^="mailto:"]')
    if (email) email.textContent = `${'himpunan.mahasiswa.'.repeat(4)}@uninus.ac.id`
  })
  for (const width of [360, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 800 })
    const tooWide = await page
      .locator('html, main :is(h3, h4, dt, dd), main li p, footer p')
      .evaluateAll((all) =>
        all.filter((el) => el.scrollWidth > el.clientWidth).map((el) => el.tagName),
      )
    expect(tooWide, `lebar ${width}`).toEqual([])
  }
})
