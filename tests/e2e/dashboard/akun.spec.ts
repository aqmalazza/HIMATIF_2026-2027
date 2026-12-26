import { expect, field, installApp, NEW_PASSWORD, PASSWORD, signIn, test } from './bantuan'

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
