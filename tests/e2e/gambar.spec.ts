import { expect, test } from '@playwright/test'

// Gambar contoh selalu ikut diuji, supaya ujinya tetap berarti sebelum ada foto asli di halaman.
const sample = '/_next/image?url=%2Fimages%2Fcontoh-foto-pengurus.webp&w=640&q=75'

// Jika pengolah gambar gagal dimuat, Next.js mengirim gambar asli tanpa pesan kesalahan.
test('gambar diperkecil sesuai ukuran yang diminta', async ({ page }) => {
  await page.goto('/')
  const onPage = await page
    .locator('img[srcset*="/_next/image"]')
    .evaluateAll((all) => all.map((img) => img.getAttribute('srcset')!.split(' ')[0]!))
  const images = await page.evaluate(
    (addresses) =>
      Promise.all(
        addresses.map(async (address) => {
          const url = new URL(address, location.href)
          const { width } = await createImageBitmap(await (await fetch(url)).blob())
          return { url: url.href, width, requested: Number(url.searchParams.get('w')) }
        }),
      ),
    [sample, ...onPage],
  )
  for (const { url, width, requested } of images) expect(width, url).toBeLessThanOrEqual(requested)
})
