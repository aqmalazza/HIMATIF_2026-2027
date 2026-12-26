import { defineConfig, devices } from '@playwright/test'

// Tanpa BASE_URL, pengujian menjalankan hasil build produksi sendiri, supaya CSP yang diuji sama
// dengan yang dirilis. BASE_URL dipakai untuk menguji situs yang sudah berjalan di belakang Nginx.
const target = process.env.BASE_URL
const port = 3100
const baseURL = target ?? `http://127.0.0.1:${port}`

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  // WebKit di mesin tanpa kartu grafis melukis dengan prosesor. Dua sekaligus saling memperlambat
  // sampai geraknya tinggal beberapa frame, jadi situs yang dirilis diuji satu per satu.
  workers: target ? 1 : undefined,
  reporter: process.env.CI ? [['list'], ['github']] : 'list',
  use: { baseURL, ignoreHTTPSErrors: Boolean(target) },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    // CSP produksi memaksa HTTPS di Safari, jadi WebKit hanya diuji lewat Nginx.
    ...(target ? [{ name: 'webkit', use: { ...devices['Desktop Safari'] } }] : []),
  ],
  webServer: target
    ? undefined
    : {
        command: 'npm run start',
        env: { PORT: String(port), APP_URL: 'https://contoh.kampus.ac.id' },
        url: baseURL,
        reuseExistingServer: false,
      },
})
