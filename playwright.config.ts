import { defineConfig, devices } from '@playwright/test'

const port = 3100
const baseURL = `http://127.0.0.1:${port}`

// Pengujian halaman memakai hasil build produksi, supaya CSP yang diuji sama dengan yang dirilis.
export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  reporter: 'list',
  use: { baseURL },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'npm run start',
    env: { PORT: String(port), APP_URL: 'https://contoh.kampus.ac.id' },
    url: baseURL,
    reuseExistingServer: false,
  },
})
