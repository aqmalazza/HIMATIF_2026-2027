import { expect, test } from '@playwright/test'

test('ikon situs terpasang dan bisa dibuka', async ({ page, request }) => {
  await page.goto('/')
  const icons = await page
    .locator('link[rel="icon"], link[rel="apple-touch-icon"]')
    .evaluateAll((all) => all.map((link) => link.getAttribute('href')!))
  expect(icons.length).toBe(3)
  for (const icon of icons) {
    const response = await request.get(icon)
    expect(response.status(), icon).toBe(200)
    expect(response.headers()['content-type'], icon).toMatch(/^image\//)
  }
})
