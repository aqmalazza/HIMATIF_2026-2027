import { addAccount } from '../../isi-database'
import { authenticatorCode } from '../../kode-autentikator'
import {
  ADMIN_SESSION,
  collectErrors,
  expect,
  field,
  installApp,
  NEW_PASSWORD,
  newEmail,
  PASSWORD,
  signIn,
  test,
} from './bantuan'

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
  await page.context().storageState({ path: ADMIN_SESSION })
})
