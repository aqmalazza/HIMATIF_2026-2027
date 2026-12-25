import { spawnSync } from 'node:child_process'
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

const check = (folder: string) =>
  spawnSync(process.execPath, ['scripts/cek-isi.mts', folder], { encoding: 'utf8' })

// Setiap uji menjalankan proses Node terpisah, jadi batas waktunya lebih longgar dari bawaan.
describe('DTA-04 pemeriksa isi sebelum build', { timeout: 30_000 }, () => {
  let folder: string

  beforeEach(() => {
    folder = mkdtempSync(join(tmpdir(), 'cek-isi-'))
    cpSync('tests/fixtures', folder, { recursive: true })
  })
  afterEach(() => rmSync(folder, { recursive: true }))

  it('meloloskan isi yang benar', () => {
    expect(check(folder).status).toBe(0)
  })

  it('menyebut nama berkas dan kolom yang salah', () => {
    const file = join(folder, 'programs.json')
    const programs = JSON.parse(readFileSync(file, 'utf8'))
    programs[1].status = 'BERJALAN'
    writeFileSync(file, JSON.stringify(programs))

    const result = check(folder)
    expect(result.status).toBe(1)
    expect(result.stderr).toContain('content/programs.json → [1].status')
  })

  it('menolak JSON rusak dan berkas yang hilang', () => {
    writeFileSync(join(folder, 'site.json'), '{ rusak')
    rmSync(join(folder, 'posts.json'))

    const result = check(folder)
    expect(result.status).toBe(1)
    expect(result.stderr).toContain('content/site.json: bukan JSON yang benar')
    expect(result.stderr).toContain('content/posts.json: tidak bisa dibaca')
  })
})
