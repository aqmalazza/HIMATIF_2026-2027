import type { Browser } from '@playwright/test'
import { addRole } from '../../isi-database'
import {
  ADMIN_SESSION,
  collectErrors,
  expect,
  field,
  NEW_PASSWORD,
  newEmail,
  signIn,
  test,
} from './bantuan'

test.use({ storageState: ADMIN_SESSION })

/** Peramban milik orang lain, tanpa sesi Ketua. */
const anotherPerson = async (browser: Browser) =>
  (await browser.newContext({ storageState: undefined, reducedMotion: 'reduce' })).newPage()

test('PRN-06 akun baru langsung bisa dipakai, sesuai centang perannya', async ({
  page,
  browser,
  context,
}) => {
  test.slow()
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  const errors = collectErrors(page)
  const email = newEmail()
  const roleName = `Pencatat ${email}`
  await addRole(roleName, ['audit.view'])

  await page.goto('/dashboard/akun-pengurus')
  await page.getByRole('button', { name: 'Tambah akun' }).click()
  const dialog = page.getByRole('dialog')
  await field(dialog, 'Nama lengkap').fill('[CONTOH] Rani')
  await field(dialog, 'Email').fill(email)
  await dialog.getByRole('button', { name: 'Tambah akun' }).click()
  const role = dialog.getByRole('combobox', { name: 'Peran' })
  await expect(role).toBeFocused()
  await expect(role).toHaveAccessibleDescription('Pilih peran.')
  await expect(field(dialog, 'Email')).toHaveValue(email)
  await role.selectOption({ label: roleName })
  await dialog.getByRole('button', { name: 'Tambah akun' }).click()

  await expect(dialog.getByText('Akun sudah dibuat')).toBeVisible()
  await dialog.getByRole('button', { name: 'Salin pesan' }).click()
  await expect(dialog.getByRole('status')).toHaveText('Sudah disalin.')
  const message = await page.evaluate(() => navigator.clipboard.readText())
  expect(message).toContain('https://contoh.kampus.ac.id/asup')
  const password = /sementara: (\S+)/.exec(message)![1]!
  await dialog.getByRole('button', { name: 'Selesai' }).click()
  await expect(dialog).toHaveCount(0)

  const holder = await anotherPerson(browser)
  await holder.goto('/asup')
  await signIn(holder, email, password)
  await expect(holder).toHaveURL('/dashboard/mulai')
  await field(holder, 'Kata sandi sementara').fill(password)
  await field(holder, 'Kata sandi baru').fill(NEW_PASSWORD)
  await holder.getByRole('button', { name: 'Ganti kata sandi' }).click()
  await expect(holder).toHaveURL('/dashboard')
  await expect(holder.getByRole('link', { name: 'Akun pengurus' })).toHaveCount(0)
  expect((await holder.goto('/dashboard/akun-pengurus'))!.status()).toBe(404)

  await page.goto(`/dashboard/akun-pengurus?cari=${email}`)
  await page.getByRole('link', { name: '[CONTOH] Rani' }).click()
  await page.getByRole('button', { name: 'Nonaktifkan' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Nonaktifkan' }).click()
  await expect(page.getByRole('button', { name: 'Aktifkan lagi' })).toBeVisible()
  await holder.goto('/dashboard')
  await expect(holder).toHaveURL('/asup')
  await holder.context().close()
  expect(errors).toEqual([])
})

test('S-08 mengatur ulang kata sandi meminta kata sandi Ketua', async ({ page, account }) => {
  await page.goto(`/dashboard/akun-pengurus/${account.id}`)
  await page.getByRole('button', { name: 'Atur ulang kata sandi' }).click()
  const dialog = page.getByRole('dialog')
  await field(dialog, 'Kata sandi Anda').fill('bukan kata sandinya')
  await dialog.getByRole('button', { name: 'Buat kata sandi sementara' }).click()
  await expect(field(dialog, 'Kata sandi Anda')).toBeFocused()
  await field(dialog, 'Kata sandi Anda').fill(NEW_PASSWORD)
  await dialog.getByRole('button', { name: 'Buat kata sandi sementara' }).click()
  await expect(dialog.getByText(`Email: ${account.email}`)).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('region', { name: 'Keadaan akun' })).toContainText('Belum dipakai')
})

test('saringannya tersimpan di alamat halaman', async ({ page, account }) => {
  const search = page.getByRole('searchbox', { name: 'Cari nama atau email' })
  const names = page.getByRole('table').getByRole('link')
  await page.goto('/dashboard/akun-pengurus')
  await search.fill(account.email)
  await expect(page).toHaveURL(new RegExp(`cari=${encodeURIComponent(account.email)}`))
  await expect(names).toHaveText([account.name])
  await expect(page.getByRole('status')).toHaveText('1 akun')
  await expect(search).toBeFocused()

  await page.getByRole('combobox', { name: 'Status' }).selectOption('Nonaktif')
  await expect(page.getByText('Tidak ada akun yang cocok')).toBeVisible()
  await page.reload()
  await expect(search).toHaveValue(account.email)
  await expect(page.getByRole('combobox', { name: 'Status' })).toHaveValue('nonaktif')

  await page.getByRole('button', { name: 'Hapus saringan' }).click()
  await expect(page).toHaveURL('/dashboard/akun-pengurus')
  await expect(search).toHaveValue('')
  await expect(names.first()).toContainText('(Anda)')
})
