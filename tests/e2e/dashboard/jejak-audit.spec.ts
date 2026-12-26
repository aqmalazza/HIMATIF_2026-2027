import { readFile } from 'node:fs/promises'
import { addAccount } from '../../isi-database'
import { ADMIN_SESSION, collectErrors, expect, newEmail, signIn, test } from './bantuan'

test.describe('AUD-05 jejak audit untuk Ketua', () => {
  test.use({ storageState: ADMIN_SESSION })

  test('riwayat sebuah peran terbuka di jejak audit, dengan rincian dan ekspornya', async ({
    page,
    account,
  }) => {
    const errors = collectErrors(page)
    const roleName = `Peran ${account.email}`
    await page.goto(`/dashboard/peran/${account.roleId}`)
    await page.getByRole('group', { name: 'Berita' }).getByLabel('Tulis').check()
    await page.getByRole('button', { name: 'Simpan' }).click()
    const history = page.getByRole('region', { name: 'Riwayat' })
    await expect(history).toContainText('Hak ditambah: Berita (Lihat, Tulis)')
    await history.getByRole('link', { name: 'Lihat semua' }).click()

    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Jejak audit')
    await expect(page.getByRole('status').filter({ hasText: 'catatan' })).toHaveText('1 catatan')
    await expect(page.getByText(`Hanya ${roleName}`)).toBeVisible()
    const entry = page.getByRole('main').locator('details')
    await expect(entry).toHaveCount(1)
    await entry.locator('summary').focus()
    await page.keyboard.press('Enter')
    await expect(entry.getByText('Berita (Lihat, Tulis)')).toBeVisible()
    await expect(entry).toContainText('Chrome di')

    const download = page.waitForEvent('download')
    await page.getByRole('button', { name: 'Ekspor CSV' }).click()
    const file = await readFile(await (await download).path(), 'utf8')
    expect(file.trim().split('\r\n')).toHaveLength(2)
    expect(file).toContain(`"Mengubah peran";"${roleName}"`)

    // Mengganti kegiatannya tidak melepas saringan datanya.
    await page.getByRole('combobox', { name: 'Kegiatan' }).selectOption('Menghapus peran')
    await expect(page.getByText('Tidak ada catatan yang cocok')).toBeVisible()
    await page.getByRole('button', { name: 'Hapus saringan' }).click()
    await expect(page).toHaveURL('/dashboard/jejak-audit')
    await expect(entry.filter({ hasText: 'Mengekspor jejak audit 1 catatan' })).toBeVisible()
    expect(errors).toEqual([])
  })
})

test('peran dengan hak Jejak audit hanya melihat menu itu', async ({ page }) => {
  const { email } = await addAccount(newEmail(), ['audit.view'])
  await page.goto('/asup')
  await signIn(page, email)
  await page.getByRole('link', { name: 'Jejak audit' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Jejak audit')
  await expect(page.getByRole('navigation', { name: 'Menu utama' }).getByRole('link')).toHaveText([
    'Ringkasan',
    'Jejak audit',
  ])
  expect((await page.goto('/dashboard/peran'))!.status()).toBe(404)
})
