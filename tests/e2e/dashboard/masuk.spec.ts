import { collectErrors, expect, field, leaveIdle, PASSWORD, signIn, test } from './bantuan'

test('AMN-10 tanpa masuk, semua alamat dashboard diarahkan ke halaman login', async ({ page }) => {
  for (const path of ['/dashboard', '/dashboard/akun', '/dashboard/mulai', '/dashboard/apa-saja']) {
    await page.goto(path)
    await expect(page).toHaveURL(/\/asup(\?|$)/)
  }
})

test('MSK-03 masuk, lalu kembali ke halaman yang tadi dibuka', async ({ page, account }) => {
  const errors = collectErrors(page)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/dashboard/akun')
  await expect(page).toHaveURL('/asup?ke=%2Fdashboard%2Fakun')
  await signIn(page, account.email)
  await expect(page.getByText('Berhasil. Membuka dashboard...')).toBeVisible()
  await expect(page.locator('aside')).toHaveAttribute('data-status', 'open')
  await expect(page).toHaveURL('/dashboard/akun')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Akun saya')
  // Yang sudah masuk tidak melihat halaman login lagi.
  await page.goto('/asup')
  await expect(page).toHaveURL('/dashboard')
  expect(errors).toEqual([])
})

test('MSK-05 kata sandi salah: isian tetap ada, dan tidak pernah masuk ke alamat', async ({
  page,
  account,
}) => {
  await page.goto('/asup')
  await signIn(page, account.email, 'sepatu biru di atas genteng')
  await expect(page.getByRole('status')).toHaveText('Email atau kata sandi salah.')
  await expect(page.locator('aside')).toHaveAttribute('data-status', 'refused')
  await expect(page.getByLabel('Email')).toHaveValue(account.email)
  await expect(field(page, 'Kata sandi')).toBeFocused()
  await expect(page).toHaveURL('/asup')
  expect((await page.context().cookies()).length).toBe(0)
  await expect(page.locator('aside')).not.toContainText(/sepatu|contoh\.test/)
})

test('isian yang belum lengkap ditandai dan mendapat fokus', async ({ page }) => {
  await page.goto('/asup')
  await signIn(page, 'bukan email', '')
  await expect(page.getByLabel('Email')).toBeFocused()
  await expect(page.getByLabel('Email')).toHaveAccessibleDescription(
    'Isi alamat email yang lengkap.',
  )
  await expect(field(page, 'Kata sandi')).toHaveAccessibleDescription('Isi kata sandi.')
})

test('MSK-04 kata sandi bisa ditampilkan', async ({ page }) => {
  await page.goto('/asup')
  const password = field(page, 'Kata sandi')
  await password.fill(PASSWORD)
  await expect(password).toHaveAttribute('type', 'password')
  await page.getByRole('button', { name: 'Tampilkan kata sandi' }).click()
  await expect(password).toHaveAttribute('type', 'text')
  await expect(password).toHaveValue(PASSWORD)
})

test('MSK-08 sesi yang habis meminta masuk lagi, lalu kembali ke tempat semula', async ({
  page,
  account,
}) => {
  await page.goto('/asup')
  await signIn(page, account.email)
  await expect(page).toHaveURL('/dashboard')
  await leaveIdle(account.id)
  await page.goto('/dashboard/akun')
  await expect(page).toHaveURL('/asup?ke=%2Fdashboard%2Fakun')
  await signIn(page, account.email)
  await expect(page).toHaveURL('/dashboard/akun')
})

test('MSK-08 sesi habis saat form terisi: tulisannya tetap ada', async ({ page, account }) => {
  await page.goto('/asup?ke=/dashboard/akun')
  await signIn(page, account.email)
  const next = field(page, 'Kata sandi baru')
  await next.fill('payung hijau mengejar kereta')
  await field(page, 'Kata sandi sekarang').fill(PASSWORD)
  await leaveIdle(account.id)
  await page.getByRole('button', { name: 'Ganti kata sandi' }).click()
  await expect(page.getByText('Sesi Anda sudah berakhir.')).toBeVisible()
  await expect(page.getByRole('link', { name: 'Masuk di tab baru' })).toBeVisible()
  await expect(next).toHaveValue('payung hijau mengejar kereta')
  await expect(page).toHaveURL('/dashboard/akun')
})

test('keluar menutup dashboard, juga lewat tombol kembali', async ({ page, account }) => {
  await page.goto('/asup')
  await signIn(page, account.email)
  await expect(page).toHaveURL('/dashboard')
  const menu = page.getByRole('button', { name: `Akun ${account.name}` })
  await menu.click()
  await page.getByRole('link', { name: 'Akun saya' }).click()
  await expect(page).toHaveURL('/dashboard/akun')
  await menu.click()
  await page.getByRole('button', { name: 'Keluar', exact: true }).click()
  await expect(page).toHaveURL('/asup')
  await page.goBack()
  await expect(page).toHaveURL(/\/asup/)
  await expect(page.getByText(account.name)).toHaveCount(0)
})

test('AMN-02 landing page tetap tanpa cookie, juga setelah pernah masuk', async ({
  page,
  account,
  browser,
}) => {
  await page.goto('/')
  expect(await page.context().cookies()).toEqual([])

  await page.goto('/asup')
  await signIn(page, account.email)
  await expect(page).toHaveURL('/dashboard')
  const cookies = await page.context().cookies()
  expect(cookies.length).toBeGreaterThan(0)
  for (const cookie of cookies) expect(cookie).toMatchObject({ httpOnly: true, secure: true })

  const visitor = await browser.newPage()
  const response = await visitor.goto('/')
  expect(await response!.allHeaders()).not.toHaveProperty('set-cookie')
  await visitor.close()
})
