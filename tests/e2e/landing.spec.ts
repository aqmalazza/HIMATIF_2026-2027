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
