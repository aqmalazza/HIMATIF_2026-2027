import { expect, test } from '@playwright/test'

// Jika pengolah gambar gagal dimuat, Next.js mengirim gambar asli tanpa pesan kesalahan.
test('gambar diperkecil sesuai ukuran yang diminta', async ({ page }) => {
  await page.goto('/')
  const images = await page.locator('img[srcset*="/_next/image"]').evaluateAll((all) =>
    Promise.all(
      all.map(async (img) => {
        const url = new URL(img.getAttribute('srcset')!.split(' ')[0]!, location.href)
        const { width } = await createImageBitmap(await (await fetch(url)).blob())
        return { url: url.href, width, requested: Number(url.searchParams.get('w')) }
      }),
    ),
  )
  expect(images.length).toBeGreaterThan(0)
  for (const { url, width, requested } of images) expect(width, url).toBeLessThanOrEqual(requested)
})
