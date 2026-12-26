import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { contentSchemas, landingSchema, siteSchema } from '@/server/content/schema'

describe('alamat layanan', () => {
  const landing = (href: string | null) => ({
    opening: ['Satu', 'Dua', 'Tiga'],
    heroSentence: 'Kalimat pengenal',
    marquee: 'SEMBOYAN',
    services: [{ title: 'Aspirasi', description: 'Sampaikan masukan', preview: 'aspirasi', href }],
  })

  it.each([null, '/aspirasi'])('menerima %s', (href) => {
    expect(landingSchema.safeParse(landing(href)).success).toBe(true)
  })

  it.each(['', '//situs-lain.com', '/\\situs-lain.com', 'https://situs-lain.com', 'javascript:x'])(
    'menolak %s',
    (href) => {
      expect(landingSchema.safeParse(landing(href)).success).toBe(false)
    },
  )
})

describe('jumlah foto galeri', () => {
  const gallery = (count: number) => ({
    sentences: ['Kalimat satu', 'Kalimat dua'],
    photos: Array.from({ length: count }, (_, i) => ({ src: `/images/${i}.webp`, alt: 'Contoh' })),
  })

  it.each([
    [0, true],
    [6, false],
    [7, true],
    [8, false],
  ])('%i foto', (count, valid) => {
    expect(contentSchemas['gallery.json'].safeParse(gallery(count)).success).toBe(valid)
  })
})

describe('kolom yang tidak dikenal ditolak', () => {
  it.each(Object.entries(contentSchemas))('%s', (file, schema) => {
    const content = JSON.parse(readFileSync(`tests/fixtures/${file}`, 'utf8'))
    const target = Array.isArray(content) ? content[0] : content
    target.publised = false

    const issues = schema.safeParse(content).error?.issues ?? []
    expect(issues).toHaveLength(1)
    expect(issues[0]).toMatchObject({ code: 'unrecognized_keys', keys: ['publised'] })
  })

  it('juga di dalam kontak, media sosial, dan layanan', () => {
    const site = JSON.parse(readFileSync('tests/fixtures/site.json', 'utf8'))
    site.contact.telepon = '-'
    site.social.facebook = null
    expect(siteSchema.safeParse(site).error?.issues).toHaveLength(2)

    const landing = JSON.parse(readFileSync('tests/fixtures/landing.json', 'utf8'))
    landing.services[0].link = null
    expect(landingSchema.safeParse(landing).success).toBe(false)
  })
})
