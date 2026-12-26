import { defineConfig, devices } from '@playwright/test'
import { testDatabase } from './tests/database-address'

// Tanpa BASE_URL, pengujian menjalankan hasil build produksi sendiri, supaya CSP yang diuji sama
// dengan yang dirilis. BASE_URL dipakai untuk menguji situs yang sudah berjalan di belakang Nginx.
const target = process.env.BASE_URL
const port = 3100
// Akun pemilik tabel sengaja tidak diberikan, karena situs tidak boleh membutuhkannya (AMN-12).
const { DATABASE_URL, AUTH_SECRET } = testDatabase('himatif_e2e')
const baseURL = target ?? `http://127.0.0.1:${port}`

export default defineConfig({
  testDir: 'tests/e2e',
  // Uji dashboard mengisi dan mengosongkan databasenya, jadi tidak pernah ke situs yang dirilis.
  testIgnore: target ? 'dashboard/**' : undefined,
  globalSetup: target ? undefined : './tests/e2e/dashboard/siapkan.ts',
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
        env: {
          PORT: String(port),
          APP_URL: 'https://contoh.kampus.ac.id',
          DATABASE_URL,
          AUTH_SECRET,
        },
        url: baseURL,
        reuseExistingServer: false,
      },
})
