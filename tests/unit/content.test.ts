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

  it('tidak memuat NIM atau nomor telepon (BHN-05)', () => {
    for (const file of Object.keys(contentSchemas))
      expect(readFileSync(`content/${file}`, 'utf8'), file).not.toMatch(
        /\d{9,}|(\+62|\b08)[\d -]{7,}/,
      )
  })
})
