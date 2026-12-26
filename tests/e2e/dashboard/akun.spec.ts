import type { Locator, Page } from '@playwright/test'
import { authenticatorCode } from '../../kode-autentikator'
import { addAccount } from '../../isi-database'
import { collectErrors, expect, field, newEmail, PASSWORD, signIn, test } from './bantuan'

const NEW_PASSWORD = 'payung hijau mengejar kereta'

/** Memasukkan kuncinya seperti ke aplikasi autentikator, lalu mengetik kode yang ditampilkannya. */
async function installApp(place: Page | Locator, password: string) {
  await field(place, 'Kata sandi Anda').fill(password)
  await place.getByRole('button', { name: 'Lanjut' }).click()
  await expect(place.getByRole('img', { name: 'Kode QR' })).toBeVisible()
  await place.getByText('Kode QR tidak bisa dipindai?').click()
  const key = (await place.locator('details code').textContent())!.replaceAll(' ', '')
  await place.getByLabel('Kode dari aplikasi').fill(authenticatorCode(key))
  await place.getByRole('button', { name: 'Nyalakan' }).click()
  return key
}

test('Ketua menyiapkan akun, lalu masuk dengan kode dua langkah', async ({ page }) => {
  test.slow()
  const errors = collectErrors(page)
  const email = newEmail()
  await addAccount(email, undefined, { mustChangePassword: true })

  await page.goto('/asup')
  await signIn(page, email)
  await expect(page).toHaveURL('/dashboard/mulai')
  // Selama belum selesai, halaman lain belum bisa dibuka.
  await page.goto('/dashboard/akun')
  await expect(page).toHaveURL('/dashboard/mulai')

  await field(page, 'Kata sandi sementara').fill(PASSWORD)
  await field(page, 'Kata sandi baru').fill('pendek')
  await page.getByRole('button', { name: 'Ganti kata sandi' }).click()
  await expect(field(page, 'Kata sandi baru')).toBeFocused()
  await field(page, 'Kata sandi baru').fill(NEW_PASSWORD)
  await page.getByRole('button', { name: 'Ganti kata sandi' }).click()
  await expect(page.getByText('Sudah diganti.')).toBeVisible()

  const key = await installApp(page, NEW_PASSWORD)
  await expect(page.getByRole('heading', { name: /Simpan sepuluh kode/ })).toBeFocused()
  const codes = await page.locator('li code').allTextContents()
  expect(codes).toHaveLength(10)
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Unduh' }).click()
  expect((await download).suggestedFilename()).toBe('kode-pemulihan-himatif.txt')
  await page.getByRole('button', { name: 'Buka dashboard' }).click()
  await expect(page).toHaveURL('/dashboard')

  await page.getByRole('button', { name: /^Akun / }).click()
  await page.getByRole('button', { name: 'Keluar', exact: true }).click()
  await expect(page).toHaveURL('/asup')

  // Kata sandi saja belum cukup. Kodenya langsung terkirim setelah enam angka.
  await signIn(page, email, NEW_PASSWORD)
  await expect(page.getByRole('heading', { name: 'Kode dua langkah' })).toBeVisible()
  await page.reload()
  await page.getByLabel('Kode dari aplikasi').fill('000000')
  await expect(page.getByRole('status')).toContainText('Kode ini salah.')
  // Kode yang tadi sudah terpakai, jadi dipakai kode berikutnya.
  await page.getByLabel('Kode dari aplikasi').fill(authenticatorCode(key, Date.now() + 30_000))
  await expect(page).toHaveURL('/dashboard')

  await page.goto('/dashboard/akun')
  await expect(page.getByText('Menyala. Tersisa 10 kode pemulihan.')).toBeVisible()
  await page.getByRole('button', { name: 'Buat kode pemulihan baru' }).click()
  const dialog = page.getByRole('dialog')
  await field(dialog, 'Kata sandi Anda').fill(NEW_PASSWORD)
  await dialog.getByRole('button', { name: 'Buat kode baru' }).click()
  await expect(dialog.locator('li code')).toHaveCount(10)
  const [recoveryCode] = await dialog.locator('li code').allTextContents()
  expect(codes).not.toContain(recoveryCode)
  await dialog.getByRole('button', { name: 'Selesai' }).click()
  await expect(dialog).toHaveCount(0)

  await page.context().clearCookies()
  await page.goto('/asup')
  await signIn(page, email, NEW_PASSWORD)
  await page.getByRole('button', { name: 'Pakai kode pemulihan' }).click()
  await page.getByLabel('Kode pemulihan').fill(recoveryCode!.toUpperCase())
  await page.getByRole('button', { name: 'Lanjut' }).click()
  await expect(page).toHaveURL('/dashboard')
  await page.goto('/dashboard/akun')
  await expect(page.getByText('Menyala. Tersisa 9 kode pemulihan.')).toBeVisible()
  expect(errors).toEqual([])
})

test('MSK-10 mengganti kata sandi tidak mengeluarkan perangkat yang sedang dipakai', async ({
  page,
  account,
}) => {
  await page.goto('/asup?ke=/dashboard/akun')
  await signIn(page, account.email)
  await field(page, 'Kata sandi sekarang').fill(PASSWORD)
  await field(page, 'Kata sandi baru').fill(NEW_PASSWORD)
  await page.getByRole('button', { name: 'Ganti kata sandi' }).click()
  await expect(page.getByText('Kata sandi sudah diganti.')).toBeVisible()
  await expect(page).toHaveURL('/dashboard/akun')
  await expect(field(page, 'Kata sandi baru')).toHaveValue('')
  await page.reload()
  await expect(page).toHaveURL('/dashboard/akun')
})

test('MSK-07 berhenti saat mengganti aplikasi: halamannya menulis keadaan sebenarnya', async ({
  page,
  account,
}) => {
  await page.goto('/asup?ke=/dashboard/akun')
  await signIn(page, account.email)
  const dialog = page.getByRole('dialog')
  await page.getByRole('button', { name: 'Pasang kode dua langkah' }).click()
  await installApp(dialog, PASSWORD)
  await dialog.getByRole('button', { name: 'Selesai' }).click()
  await expect(page.getByText('Menyala. Tersisa 10 kode pemulihan.')).toBeVisible()

  await page.getByRole('button', { name: 'Ganti aplikasi autentikator' }).click()
  await field(dialog, 'Kata sandi Anda').fill(PASSWORD)
  await dialog.getByRole('button', { name: 'Lanjut' }).click()
  await expect(dialog.getByRole('img', { name: 'Kode QR' })).toBeVisible()
  await dialog.getByRole('button', { name: 'Tutup' }).click()
  await expect(page.getByText('Belum menyala.')).toBeVisible()
})

test('MSK-10 mengeluarkan perangkat lain', async ({ page, account, browser }) => {
  const phone = await browser.newPage({ userAgent: 'Mozilla/5.0 (Linux; Android 16) Chrome/143.0' })
  await phone.goto('/asup')
  await signIn(phone, account.email)
  await expect(phone).toHaveURL('/dashboard')

  await page.goto('/asup?ke=/dashboard/akun')
  await signIn(page, account.email)
  const row = page.getByRole('listitem').filter({ hasText: 'Chrome di Android' })
  await row.getByRole('button', { name: 'Keluarkan' }).click()
  await expect(row).toHaveCount(0)
  await phone.goto('/dashboard/akun')
  await expect(phone).toHaveURL(/\/asup/)
  await phone.close()
})

test('alamat yang tidak ada tetap di dalam dashboard', async ({ page, account }) => {
  await page.goto('/asup?ke=/dashboard/tidak-ada')
  await signIn(page, account.email)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Halaman ini tidak bisa dibuka')
  await page.getByRole('link', { name: 'Kembali ke Ringkasan' }).click()
  await expect(page).toHaveURL('/dashboard')
})
