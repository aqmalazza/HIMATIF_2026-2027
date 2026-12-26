import { readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { contentSchemas } from '@/server/content/schema'

describe('T-01 berkas di content/', () => {
  it.each(Object.entries(contentSchemas))('%s lolos skema', (file, schema) => {
    const result = schema.safeParse(JSON.parse(readFileSync(`content/${file}`, 'utf8')))
    expect(result.error?.issues ?? []).toEqual([])
  })

  it('setiap berkas JSON punya skema', () => {
    const files = readdirSync('content').filter((name) => name.endsWith('.json'))
    expect(files.sort()).toEqual(Object.keys(contentSchemas).sort())
  })

  it('tidak memuat NIM atau nomor telepon, selain nomor resmi admin (BHN-05)', () => {
    // Satu-satunya nomor yang boleh tampil, diberikan pemilik produk untuk footer. Nomor lain, atau
    // nomor ini di tempat lain, tetap ditolak. Mengganti nomornya berarti mengubah baris ini juga.
    const official = '"whatsapp": "+62 851-1170-9558"'
    for (const file of Object.keys(contentSchemas)) {
      const text = readFileSync(`content/${file}`, 'utf8')
      expect(file === 'site.json' ? text.replace(official, '') : text, file).not.toMatch(
        /\d{9,}|(\+62|\b08)[\d -]{7,}/,
      )
    }
  })
})
