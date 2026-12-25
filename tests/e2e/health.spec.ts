import { expect, test } from '@playwright/test'

test('T-07 /api/health menjawab status ok', async ({ request }) => {
  const response = await request.get('/api/health')
  expect(response.status()).toBe(200)
  expect(await response.json()).toEqual({ status: 'ok' })
})
