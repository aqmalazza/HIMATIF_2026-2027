import { describe, expect, it } from 'vitest'
import { hashPassword, passwordProblem, verifyPassword } from '@/server/auth/password'

describe('MSK-04 syarat kata sandi baru', () => {
  it.each([
    'kuda baterai jepitan benar',
    'sepatu biru di atas genteng',
    'Zx9!kQ2#vB7$mW4&',
    'hujan turun saat rapat dimulai 7 menit',
  ])('menerima %s', (password) => {
    expect(passwordProblem(password)).toBeNull()
  })

  it.each([
    ['terlalu pendek', 'kuda baterai'],
    ['terlalu panjang', 'kuda baterai '.repeat(10)],
    ['satu huruf diulang', 'aaaaaaaaaaaaaaaaaaaa'],
    ['satu kata diulang', 'kudakudakudakudakuda'],
    ['urutan angka', '123456789012345678'],
    ['urutan papan ketik', 'qwertyuiopasdfghjkl'],
    ['urutan terbalik', '0987654321poiuytrewq'],
    ['nama himpunan dan tahun', 'Himatif Uninus 2026!'],
    ['kata sandi umum', 'passwordpassword123'],
    ['gabungan kata umum', 'katasandi admin himatif'],
  ])('menolak %s', (_, password) => {
    expect(passwordProblem(password)).toMatch(/karakter|mudah ditebak/)
  })

  it('menolak nama dan email pemiliknya', () => {
    const password = 'Contohwati Sukamaju 99'
    expect(passwordProblem(password)).toBeNull()
    expect(passwordProblem(password, ['Contohwati Sukamaju', 'contohwati@contoh.test'])).toMatch(
      'mudah ditebak',
    )
  })
})

describe('penyimpanan kata sandi', { timeout: 20_000 }, () => {
  it('hanya cocok dengan kata sandi yang benar, dan hasilnya selalu berbeda', async () => {
    const [first, second] = await Promise.all([
      hashPassword('kuda baterai jepitan'),
      hashPassword('kuda baterai jepitan'),
    ])
    expect(first).not.toBe(second)
    expect(first).not.toContain('kuda')
    expect(await verifyPassword('kuda baterai jepitan', first)).toBe(true)
    expect(await verifyPassword('kuda baterai jepitaN', first)).toBe(false)
  })

  it('huruf beraksen yang ditulis dengan dua cara tetap cocok', async () => {
    const hash = await hashPassword('café di ujung jalan')
    expect(await verifyPassword('cafe\u0301 di ujung jalan', hash)).toBe(true)
  })

  it('menolak sidik yang rusak tanpa galat', async () => {
    expect(await verifyPassword('apa saja', '')).toBe(false)
    expect(await verifyPassword('apa saja', 'bcrypt$1$2$3$aa$bb')).toBe(false)
  })
})
