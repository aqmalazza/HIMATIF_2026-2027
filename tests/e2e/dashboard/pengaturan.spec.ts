import { ADMIN_SESSION, collectErrors, expect, field, test } from './bantuan'

test.use({ storageState: ADMIN_SESSION })

test('PGT-02 menambah, mengubah, lalu menghapus periode', async ({ page }) => {
  const errors = collectErrors(page)
  await page.goto('/dashboard')
  await page.getByRole('link', { name: 'Pengaturan' }).click()
  const periods = page.getByRole('region', { name: 'Periode kepengurusan' })
  const dialog = page.getByRole('dialog')

  await periods.getByRole('button', { name: 'Tambah periode' }).click()
  await field(dialog, 'Nama').fill('[CONTOH] Periode uji')
  await dialog.getByLabel('Mulai').fill('2090-07-01')
  await dialog.getByLabel('Berakhir').fill('2090-06-30')
  await dialog.getByRole('button', { name: 'Tambah periode' }).click()
  await expect(dialog.getByLabel('Berakhir')).toHaveAccessibleDescription(
    'Harus setelah tanggal mulai.',
  )
  // Isian yang sudah benar tidak hilang.
  await expect(field(dialog, 'Nama')).toHaveValue('[CONTOH] Periode uji')
  await dialog.getByLabel('Berakhir').fill('2091-06-30')
  await dialog.getByRole('button', { name: 'Tambah periode' }).click()
  await expect(dialog).toHaveCount(0)
  await expect(periods).toContainText('1 Juli 2090 – 30 Juni 2091')
  await expect(periods).toContainText('Akan datang')

  await periods.getByRole('button', { name: 'Ubah [CONTOH] Periode uji' }).click()
  await field(dialog, 'Nama').fill('[CONTOH] Periode lain')
  await dialog.getByRole('button', { name: 'Simpan' }).click()
  await expect(dialog).toHaveCount(0)
  await periods.getByRole('button', { name: 'Ubah [CONTOH] Periode lain' }).click()
  await dialog.getByRole('button', { name: 'Hapus periode' }).click()
  const question = page.getByRole('dialog', { name: 'Hapus periode?' })
  await question.getByRole('button', { name: 'Hapus periode' }).click()
  await expect(dialog).toHaveCount(0)
  await expect(periods).not.toContainText('[CONTOH] Periode lain')
  expect(errors).toEqual([])
})

test('PGT-02 departemen diambil dari landing page, lalu dinonaktifkan', async ({ page }) => {
  await page.goto('/dashboard/pengaturan')
  const departments = page.getByRole('region', { name: 'Departemen' })
  await departments.getByRole('button', { name: 'Ambil dari landing page' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Tambahkan' }).click()
  await expect(departments).toContainText('Pengembangan Sumber Daya Mahasiswa')
  await expect(departments.getByRole('button', { name: 'Ambil dari landing page' })).toHaveCount(0)

  await departments.getByRole('button', { name: 'Ubah PSDM' }).click()
  await page.getByRole('dialog').getByRole('checkbox', { name: 'Masih aktif' }).uncheck()
  await page.getByRole('dialog').getByRole('button', { name: 'Simpan' }).click()
  await expect(departments).toContainText('Nonaktif')
})
