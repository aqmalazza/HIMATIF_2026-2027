import { spawnSync } from 'node:child_process'
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const check = (folder: string) =>
  spawnSync(process.execPath, ['scripts/cek-rilis.mts', folder], { encoding: 'utf8' })

describe('pemeriksa data contoh sebelum rilis', { timeout: 30_000 }, () => {
  it('menolak data contoh dan menyebut berkas, item, dan kolomnya', () => {
    const result = check('tests/fixtures')
    expect(result.status).toBe(1)
    expect(result.stderr).toMatch(/- programs\.json, "\[CONTOH\] [^"]+": title, summary/)
  })

  it('meloloskan isi yang tidak memuat data contoh', () => {
    const folder = mkdtempSync(join(tmpdir(), 'cek-rilis-'))
    for (const file of readdirSync('tests/fixtures').filter((name) => name.endsWith('.json'))) {
      const content = readFileSync(join('tests/fixtures', file), 'utf8')
      const real = content.replaceAll('[CONTOH]', 'Isi').replaceAll('example.com', 'himpunan.test')
      writeFileSync(join(folder, file), real.replaceAll('/contoh-', '/foto-'))
    }
    const result = check(folder)
    rmSync(folder, { recursive: true })
    expect(result.stderr).toBe('')
    expect(result.status).toBe(0)
  })
})
