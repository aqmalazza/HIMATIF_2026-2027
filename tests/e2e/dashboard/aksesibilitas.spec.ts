import { AxeBuilder } from '@axe-core/playwright'
import type { Page } from '@playwright/test'
import { addAccount } from '../../isi-database'
import {
  ADMIN_SESSION,
  expect,
  field,
  NEW_PASSWORD,
  newEmail,
  PASSWORD,
  signIn,
  test,
} from './bantuan'

/** Pelanggaran WCAG 2.2 tingkat AA yang bisa ditemukan otomatis, termasuk kontras. */
async function problemsOn(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze()
  return violations.map(({ id, nodes }) => `${id}: ${nodes.map(({ target }) => target).join()}`)
}

/** Memeriksa halaman yang terbuka di layar laptop dan HP terkecil (TMP-07). */
async function expectUsable(page: Page) {
  for (const width of [1310, 360]) {
    await page.setViewportSize({ width, height: 718 })
    expect(await problemsOn(page)).toEqual([])
    const extra = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
    expect(extra).toBeLessThanOrEqual(0)
  }
}

/** Halaman Ketua, judulnya, dan tombol yang membuka dialognya jika ada. */
const adminPages = [
  ['akun-pengurus', 'Akun pengurus', 'Tambah akun'],
  ['akun-pengurus/[akun]', '[CONTOH]', 'Atur ulang kata sandi'],
  ['jejak-audit', 'Jejak audit'],
  ['pengaturan', 'Pengaturan', 'Tambah periode'],
  ['peran', 'Peran'],
  ['peran/baru', 'Tambah peran'],
  ['peran/[peran]', 'Peran'],
] as const

for (const theme of ['malam', 'cerah']) {
  test(`TMP-06 login dan dashboard terbaca di tema ${theme}`, async ({ page }) => {
    test.slow()
    await page.addInitScript((value) => localStorage.setItem('tema-situs', value), theme)
    const email = newEmail()
    await addAccount(email, [], { mustChangePassword: true })

    await page.goto('/asup')
    await signIn(page, email, 'sepatu biru di atas genteng')
    await expect(page.getByRole('status')).toHaveText('Email atau kata sandi salah.')
    await expectUsable(page)

    await signIn(page, email)
    await expect(page).toHaveURL('/dashboard/mulai')
    await expectUsable(page)

    await field(page, 'Kata sandi sementara').fill(PASSWORD)
    await field(page, 'Kata sandi baru').fill(NEW_PASSWORD)
    await page.getByRole('button', { name: 'Ganti kata sandi' }).click()
    await expect(page).toHaveURL('/dashboard')
    await expectUsable(page)

    await page.getByRole('button', { name: 'Menu' }).click()
    await expect(page.getByRole('dialog', { name: 'Menu' })).toBeVisible()
    expect(await problemsOn(page)).toEqual([])

    await page.getByRole('link', { name: 'Akun saya' }).click()
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Akun saya')
    await expectUsable(page)

    await page.setViewportSize({ width: 1310, height: 718 })
    await page.getByRole('button', { name: 'Pasang kode dua langkah' }).click()
    const dialog = page.getByRole('dialog')
    await field(dialog, 'Kata sandi Anda').fill(NEW_PASSWORD)
    await dialog.getByRole('button', { name: 'Lanjut' }).click()
    await expect(dialog.getByRole('img', { name: 'Kode QR' })).toBeVisible()
    await expectUsable(page)
  })

  test.describe(() => {
    test.use({ storageState: ADMIN_SESSION })

    for (const [path, heading, button] of adminPages)
      test(`TMP-06 /${path} terbaca di tema ${theme}`, async ({ page, account }) => {
        await page.addInitScript((value) => localStorage.setItem('tema-situs', value), theme)
        const { id, roleId } = account
        await page.goto(`/dashboard/${path.replace('[akun]', id).replace('[peran]', roleId)}`)
        await expect(page.getByRole('heading', { level: 1 })).toContainText(heading)
        await expectUsable(page)
        if (!button) return
        await page.getByRole('button', { name: button }).click()
        await expect(page.getByRole('dialog')).toBeVisible()
        await expectUsable(page)
      })
  })
}
