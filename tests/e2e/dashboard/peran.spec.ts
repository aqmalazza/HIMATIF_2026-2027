import type { Page } from '@playwright/test'
import { ADMIN_SESSION, collectErrors, expect, field, newEmail, test } from './bantuan'

test.use({ storageState: ADMIN_SESSION })

const right = (page: Page, feature: string, label: string) =>
  page.getByRole('group', { name: feature }).getByRole('checkbox', { name: label, exact: true })

test('PRN-03 menambah, mengubah, menyalin, lalu menghapus peran', async ({ page }) => {
  const errors = collectErrors(page)
  const name = `Peran ${newEmail()}`
  await page.goto('/dashboard/peran')
  await page.getByRole('link', { name: 'Tambah peran' }).click()

  await page.getByRole('button', { name: 'Notulis' }).click()
  await expect(right(page, 'Notulensi', 'Finalkan')).toBeChecked()
  await field(page, 'Nama peran').fill(name)
  // Menulis selalu disertai melihat, dan menunya langsung menyesuaikan (PRN-04).
  const preview = page.getByRole('region', { name: 'Menu yang terlihat' })
  await expect(preview).not.toContainText('Berita')
  await right(page, 'Berita', 'Tulis').check()
  await expect(right(page, 'Berita', 'Lihat')).toBeChecked()
  await expect(preview).toContainText('Berita')
  await page.getByRole('button', { name: 'Tambah peran' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(name)

  await page.getByRole('button', { name: 'Simpan' }).click()
  await expect(page.getByText('Tidak ada yang berubah.')).toBeVisible()
  await right(page, 'Berita', 'Lihat').uncheck()
  await expect(right(page, 'Berita', 'Tulis')).not.toBeChecked()
  await page.getByRole('button', { name: 'Simpan' }).click()
  await expect(page.getByText('Tersimpan')).toBeVisible()
  await expect(right(page, 'Notulensi', 'Tulis')).toBeChecked()
  await page.reload()
  await expect(right(page, 'Berita', 'Lihat')).not.toBeChecked()
  await expect(right(page, 'Notulensi', 'Tulis')).toBeChecked()

  await page.getByRole('link', { name: 'Salin' }).click()
  await expect(field(page, 'Nama peran')).toHaveValue(`${name} (salinan)`)
  await expect(right(page, 'Notulensi', 'Finalkan')).toBeChecked()
  await page.goBack()

  await page.getByRole('button', { name: 'Hapus' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Hapus peran' }).click()
  await expect(page).toHaveURL('/dashboard/peran')
  await expect(page.getByRole('link', { name: 'Tambah peran' })).toBeVisible()
  await expect(page.getByText(name)).toHaveCount(0)
  expect(errors).toEqual([])
})

test('PRN-03 peran yang masih dipakai tidak menawarkan hapus', async ({ page, account }) => {
  await page.goto('/dashboard/peran')
  await page.getByRole('link', { name: `Peran ${account.email}` }).click()
  await expect(page.getByRole('region', { name: 'Dipakai oleh' })).toContainText(account.name)
  await expect(page.getByRole('link', { name: 'Salin' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Hapus' })).toHaveCount(0)
})

test('nama yang sudah dipakai ditandai, dan centangnya tidak hilang', async ({ page, account }) => {
  await page.goto('/dashboard/peran/baru')
  await field(page, 'Nama peran').fill(`Peran ${account.email}`)
  await right(page, 'Inventaris', 'Tulis').check()
  await page.getByRole('button', { name: 'Tambah peran' }).click()
  await expect(field(page, 'Nama peran')).toBeFocused()
  await expect(field(page, 'Nama peran')).toHaveAccessibleDescription(
    'Nama ini sudah dipakai peran lain.',
  )
  await expect(right(page, 'Inventaris', 'Tulis')).toBeChecked()
})
