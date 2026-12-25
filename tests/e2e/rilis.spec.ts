import { expect, test } from '@playwright/test'

test.skip(!process.env.BASE_URL, 'Hanya untuk situs di belakang Nginx, lihat job rilis di GitHub.')

test('HTTP dialihkan ke HTTPS', async ({ request, baseURL }) => {
  const response = await request.get(baseURL!.replace('https:', 'http:'), { maxRedirects: 0 })
  expect(response.status()).toBe(301)
  expect(response.headers()['location']).toBe(`${baseURL}/`)
})

test('SEC-14 hanya GET dan HEAD yang diterima', async ({ request }) => {
  expect((await request.head('/')).status()).toBe(200)
  for (const method of ['POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'])
    expect((await request.fetch('/', { method })).status(), method).toBe(405)
})

test('HSTS terpasang dan versi Nginx tidak terlihat', async ({ request }) => {
  const headers = (await request.get('/')).headers()
  expect(headers['strict-transport-security']).toMatch(/^max-age=\d+$/)
  expect(headers['server']).toBe('nginx')
})
