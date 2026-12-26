import { expect, test } from '@playwright/test'

const nonceOf = (csp: string | undefined) => csp?.match(/script-src [^;]*'nonce-([^']+)'/)?.[1]

for (const path of ['/', '/asup', '/alamat-yang-tidak-ada', '/images/tidak-ada.webp']) {
  test(`SEC-01 ${path} memakai nonce baru di setiap permintaan`, async ({ request }) => {
    const nonces: string[] = []
    for (let i = 0; i < 2; i++) {
      const response = await request.get(path)
      const nonce = nonceOf(response.headers()['content-security-policy'])
      expect(nonce).toBeTruthy()
      nonces.push(nonce!)

      const scripts = (await response.text()).match(/<script\b[^>]*>/g) ?? []
      expect(scripts.length).toBeGreaterThan(0)
      for (const script of scripts) expect(script).toContain(`nonce="${nonce}"`)
    }
    expect(nonces[0]).not.toBe(nonces[1])
  })
}

test('CSP produksi tidak mengizinkan eval atau skrip sisipan', async ({ request }) => {
  const csp = (await request.get('/')).headers()['content-security-policy'] ?? ''
  expect(csp).toContain("default-src 'none'")
  expect(csp).toContain("worker-src 'none'")
  expect(csp).not.toContain('unsafe-eval')
  expect(csp).not.toMatch(/script-src [^;]*unsafe-inline/)
  expect(csp).not.toMatch(/style-src [^;]*unsafe-inline/)
})

test('header keamanan terpasang dan versi server tidak terlihat', async ({ request }) => {
  const headers = (await request.get('/')).headers()
  expect(headers).toMatchObject({
    'x-content-type-options': 'nosniff',
    'x-frame-options': 'DENY',
    'referrer-policy': 'strict-origin-when-cross-origin',
    'permissions-policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
    'cross-origin-opener-policy': 'same-origin',
    'cross-origin-resource-policy': 'same-origin',
  })
  expect(headers['x-powered-by']).toBeUndefined()
})

test('SEC-05 pengolah gambar menolak gambar dari situs lain', async ({ request }) => {
  const url = encodeURIComponent('https://example.com/gambar.png')
  expect((await request.get(`/_next/image?url=${url}&w=640&q=75`)).status()).toBe(400)
})

test('SEC-08 tidak ada cookie', async ({ page, context }) => {
  await page.goto('/')
  expect(await context.cookies()).toEqual([])
})

test('halaman berjalan tanpa pelanggaran CSP, tetapi skrip sisipan ditolak', async ({ page }) => {
  const violations: string[] = []
  page.on('console', (message) => {
    if (message.text().includes('Content Security Policy')) violations.push(message.text())
  })
  await page.goto('/', { waitUntil: 'networkidle' })
  expect(violations).toEqual([])

  const ran = await page.evaluate(() => {
    const holder = document.createElement('div')
    holder.innerHTML = '<img src="data:," onerror="window.disisipi = true">'
    document.body.append(holder)
    return new Promise((resolve) => setTimeout(() => resolve('disisipi' in window), 300))
  })
  expect(ran).toBe(false)
  expect(violations.length).toBeGreaterThan(0)
})

test('security.txt memuat email pelaporan dan belum kedaluwarsa', async ({ request }) => {
  const response = await request.get('/.well-known/security.txt')
  expect(response.headers()['content-type']).toBe('text/plain; charset=utf-8')
  const text = await response.text()
  expect(text).toMatch(/^Contact: mailto:\S+@\S+$/m)
  expect(Date.parse(text.match(/^Expires: (.+)$/m)![1]!)).toBeGreaterThan(Date.now())
})
