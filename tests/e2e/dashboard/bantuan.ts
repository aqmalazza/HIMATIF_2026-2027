import { randomUUID } from 'node:crypto'
import { test as base, expect as baseExpect, type Locator, type Page } from '@playwright/test'
import { testDatabase } from '../../database-address'
import { addAccount, asOwner, PASSWORD } from '../../isi-database'
import { authenticatorCode } from '../../kode-autentikator'

export { PASSWORD }

/** Pengganti kata sandi contoh. Ketua memakainya setelah menyiapkan akunnya. */
export const NEW_PASSWORD = 'payung hijau mengejar kereta'

/** Memeriksa kata sandi sengaja lambat, dan makin lambat di mesin yang sedang sibuk. */
export const expect = baseExpect.configure({ timeout: 10_000 })

Object.assign(process.env, testDatabase('himatif_e2e'))

/**
 * Sesi Ketua yang sudah siap, disimpan oleh ketua.setup.ts. Akun Admin hanya boleh satu (PRN-02),
 * jadi semua uji yang membutuhkannya memakai sesi yang sama: test.use({ storageState }).
 */
export const ADMIN_SESSION = 'test-results/ketua.json'

type Fixtures = {
  /** Dilewati jika database ujinya mati di komputer sendiri. */
  ready: void
  /** Akun baru dengan peran tanpa hak tambahan. */
  account: Awaited<ReturnType<typeof addAccount>>
}

let visitors = 0

export const test = base.extend<Fixtures>({
  ready: [
    async ({}, provide, info) => {
      info.skip(!process.env.DASHBOARD_READY, 'Database uji mati.')
      await provide()
    },
    { auto: true },
  ],
  // Mesin uji tanpa kartu grafis kewalahan menggambar kartunya. Geraknya diuji di satu uji saja.
  contextOptions: { reducedMotion: 'reduce' },
  // Setiap uji datang dari jaringan berbeda, supaya hitungan salah masuknya tidak bercampur.
  extraHTTPHeaders: async ({}, provide, { workerIndex }) => {
    visitors += 1
    await provide({ 'X-Forwarded-For': `198.51.${workerIndex % 250}.${visitors % 250}` })
  },
  account: async ({}, provide) => provide(await addAccount(newEmail(), [])),
})

export const newEmail = () => `uji-${randomUUID().slice(0, 8)}@contoh.test`

/** Satu isian menurut labelnya, tanpa ikut menemukan bagian halaman yang judulnya sama. */
export const field = (place: Page | Locator, name: string) =>
  place.getByRole('textbox', { name, exact: true })

export async function signIn(page: Page, email: string, password = PASSWORD) {
  await field(page, 'Email').fill(email)
  await field(page, 'Kata sandi').fill(password)
  await page.getByRole('button', { name: 'Masuk', exact: true }).click()
}

/** Memasukkan kuncinya seperti ke aplikasi autentikator, lalu mengetik kode yang ditampilkannya. */
export async function installApp(place: Page | Locator, password: string) {
  await field(place, 'Kata sandi Anda').fill(password)
  await place.getByRole('button', { name: 'Lanjut' }).click()
  await expect(place.getByRole('img', { name: 'Kode QR' })).toBeVisible()
  await place.getByText('Kode QR tidak bisa dipindai?').click()
  const key = (await place.locator('details code').textContent())!.replaceAll(' ', '')
  await place.getByLabel('Kode dari aplikasi').fill(authenticatorCode(key))
  await place.getByRole('button', { name: 'Nyalakan' }).click()
  return key
}

/** Seolah-olah akun ini tidak dipakai selama lebih dari satu jam (MSK-08). */
export const leaveIdle = (userId: string) =>
  asOwner((client) =>
    client.query(
      `UPDATE sessions SET last_seen_at = now() - interval '61 minutes' WHERE user_id = $1`,
      [userId],
    ),
  )

/** Kesalahan di konsol peramban, termasuk yang ditolak CSP. */
export function collectErrors(page: Page) {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  return errors
}
