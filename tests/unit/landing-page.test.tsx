import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { LandingPage } from '@/features/landing/landing-page'
import { getLandingData, type LandingData } from '@/server/content'

const base = await getLandingData(new Date('2027-01-01T00:00:00+07:00'))
const render = (changes: Partial<LandingData> = {}) =>
  renderToStaticMarkup(<LandingPage data={{ ...base, ...changes }} />)

const ids = (html: string) => [...html.matchAll(/<section id="([^"]+)"/g)].map((m) => m[1])
const anchors = (html: string) => [...html.matchAll(/href="#([^"]+)"/g)].map((m) => m[1])

const emptyLists = { programs: [], events: [], projects: [], officers: [], posts: [] }

describe('T-04 semua daftar kosong', () => {
  const html = render(emptyLists)

  it('kegiatan dan layanan tetap tampil, section kosong disembunyikan', () => {
    expect(ids(html)).toEqual(['beranda', 'tentang', 'kegiatan', 'layanan'])
    expect(html).toContain('Belum ada kegiatan terjadwal.')
  })

  it('tidak ada tautan menuju section yang tersembunyi', () => {
    for (const id of anchors(html)) expect(ids(html)).toContain(id)
  })
})

describe('data kosong lainnya', () => {
  it('kalimat Instagram hilang jika Instagram belum diisi', () => {
    const social = { ...base.site.social, instagram: null }
    expect(render(emptyLists)).toContain('Instagram kami')
    expect(render({ ...emptyLists, site: { ...base.site, social } })).not.toContain(
      'Instagram kami',
    )
  })

  it('angka kosong atau 0 tidak tampil (LP-04)', () => {
    const profile = { ...base.profile, officerCount: 0, programCount: null, foundedYear: null }
    const html = render({ profile })
    expect(html).not.toContain('<dl')
  })

  it('tombol kontak hilang tanpa email (LP-11)', () => {
    const contact = { ...base.site.contact, email: null }
    expect(render({ site: { ...base.site, contact } })).not.toContain('mailto:')
  })

  it('kegiatan yang sudah lewat tidak tampil', async () => {
    const data = await getLandingData(new Date('2030-01-01T00:00:00+07:00'))
    expect(render(data)).toContain('Belum ada kegiatan terjadwal.')
  })
})

it('maksimal 3 teknologi per karya (LP-07)', () => {
  const html = render()
  expect(html).toContain('Node.js')
  expect(html).not.toContain('PostgreSQL')
})

it('setiap tautan keluar aman (SEC-04)', () => {
  const external = render().match(/<a [^>]*href="http[^>]*>/g) ?? []
  expect(external.length).toBeGreaterThan(0)
  for (const link of external) {
    expect(link).toContain('href="https://')
    expect(link).toContain('rel="noopener noreferrer"')
  }
})
