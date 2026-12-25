import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const images = readdirSync('public/images')

describe('gambar situs', () => {
  it('semua gambar yang disebut di content/ tersedia', () => {
    for (const file of readdirSync('content')) {
      const paths = readFileSync(`content/${file}`, 'utf8').match(/\/images\/[^"]+/g) ?? []
      for (const path of paths) expect(existsSync(`public${path}`), `${file}: ${path}`).toBe(true)
    }
  })

  it('hanya WebP atau SVG (DTA-05)', () => {
    for (const image of images) expect(image).toMatch(/\.(webp|svg)$/)
  })

  it('SVG tidak memuat skrip atau berkas dari luar (SEC-05)', () => {
    for (const image of images.filter((name) => name.endsWith('.svg'))) {
      const svg = readFileSync(`public/images/${image}`, 'utf8')
      expect(svg, image).not.toMatch(/<script|<foreignObject|<image|\son\w+=|href="(?!#)/i)
    }
  })

  it('WebP tidak memuat metadata lokasi (DTA-05)', () => {
    for (const image of images.filter((name) => name.endsWith('.webp'))) {
      const file = readFileSync(`public/images/${image}`, 'latin1')
      expect(file.includes('EXIF') || file.includes('XMP '), image).toBe(false)
    }
  })
})
