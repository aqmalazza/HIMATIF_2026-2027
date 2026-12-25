import { describe, expect, it } from 'vitest'
import { landingSchema } from '@/server/content/schema'

describe('alamat layanan', () => {
  const landing = (href: string | null) => ({
    heroSentence: 'Kalimat pengenal',
    heroImage: null,
    services: [{ title: 'Aspirasi', description: 'Sampaikan masukan', href }],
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
