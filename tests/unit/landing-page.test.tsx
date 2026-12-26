import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { whatsappUrl } from '@/components/ui/whatsapp-url'
import { LandingPage } from '@/features/landing/landing-page'
import type { LandingData } from '@/server/content'
import { sampleData } from '../fixtures/contoh'

const base = sampleData()
const render = (changes: Partial<LandingData> = {}) =>
  renderToStaticMarkup(<LandingPage data={{ ...base, ...changes }} />)

const ids = (html: string) => [...html.matchAll(/<section id="([^"]+)"/g)].map((m) => m[1])
const anchors = (html: string) => [...html.matchAll(/href="#([^"]+)"/g)].map((m) => m[1])

const gallery = { ...base.gallery, photos: [] }
const emptyLists = {
  gallery,
  programs: [],
  events: [],
  projects: [],
  officers: [],
  departments: [],
  posts: [],
}

describe('T-04 semua daftar kosong', () => {
  const html = render(emptyLists)

  it('kegiatan dan layanan tetap tampil, section kosong disembunyikan', () => {
    expect(ids(html)).toEqual(['beranda', 'tentang', 'visi-misi', 'kegiatan', 'layanan'])
    expect(html).toContain('Belum ada kegiatan terjadwal.')
  })

  it('tidak ada tautan menuju section yang tersembunyi', () => {
    for (const id of anchors(html)) expect(ids(html)).toContain(id)
  })
})

it('section yang dimatikan hilang dari halaman, menu, dan footer, walau datanya ada (LP-R2)', () => {
  expect(ids(render())).toContain('karya')
  const html = render({ landing: { ...base.landing, hiddenSections: ['karya', 'berita'] } })
  for (const id of ['karya', 'berita']) {
    expect(ids(html)).not.toContain(id)
    expect(anchors(html)).not.toContain(id)
  }
  expect(ids(html)).toContain('layanan')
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
    const html = render({ profile, programs: [] })
    expect(html).not.toContain('<dl')
  })

  it('tombol kontak hilang tanpa email (LP-11)', () => {
    const contact = { ...base.site.contact, email: null }
    expect(render({ site: { ...base.site, contact } })).not.toContain('mailto:')
  })

  it('kegiatan yang sudah lewat tidak tampil', () => {
    const data = sampleData(new Date('2030-01-01T00:00:00+07:00'))
    expect(render(data)).toContain('Belum ada kegiatan terjadwal.')
  })
})

it('kartu pengurus bisa dibuka hanya jika ada kutipan atau media sosial (LP-08)', () => {
  const html = render()
  const openable = base.officers.filter((o) => o.quote || o.instagram || o.linkedin)
  expect(openable.length).toBeGreaterThan(0)
  expect(html.match(/<details/g)).toHaveLength(openable.length)
  expect(html.match(/<summary/g)).toHaveLength(openable.length)
})

it('seluruh pengurus tampil dengan nama kabinet, kampus, dan periodenya (LP-08)', () => {
  const html = render()
  const section = html.slice(html.indexOf('<section id="pengurus"'))
  const names = base.departments.flatMap(({ name, shortName, head, divisions }) => [
    name,
    shortName,
    head.name,
    ...divisions.flatMap((division) => [
      division.name,
      ...division.members.map((member) => member.name),
    ]),
  ])
  expect(names.length).toBeGreaterThan(10)
  for (const text of [...names, ...base.officers.map((officer) => officer.name)])
    expect(section).toContain(text)
  expect(section).toContain(`aria-label="Pengurus ${base.profile.cabinetName}"`)
  for (const text of [
    base.site.headerName,
    base.site.campus,
    `Periode ${base.profile.periodLabel}`,
  ])
    expect(section).toContain(text)
  // Pengurus harian memakai judul yang sama dengan departement, tanpa jumlah orang.
  expect(section.match(/class="pohon-singkat"/g)).toHaveLength(base.departments.length + 1)
  expect(section).not.toMatch(/\d+ orang|orang di departement/)
})

it('maksimal 3 teknologi per karya (LP-07)', () => {
  const html = render()
  expect(html).toContain('Node.js')
  expect(html).not.toContain('PostgreSQL')
})

it('nomor WhatsApp langsung membuka ruang obrolannya, dan hilang jika kosong (LP-12)', () => {
  expect(whatsappUrl('+62 851-1170-9558')).toBe('https://wa.me/6285111709558')
  expect(render()).toContain(`href="${whatsappUrl(base.site.contact.whatsapp!)}"`)
  const contact = { ...base.site.contact, whatsapp: null }
  expect(render({ site: { ...base.site, contact } })).not.toContain('wa.me')
})

it('setiap tautan keluar aman (SEC-04)', () => {
  const external = render().match(/<a [^>]*href="http[^>]*>/g) ?? []
  expect(external.length).toBeGreaterThan(0)
  for (const link of external) {
    expect(link).toContain('href="https://')
    expect(link).toContain('rel="noopener noreferrer"')
  }
})
