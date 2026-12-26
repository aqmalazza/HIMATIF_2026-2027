import { describe, expect, it } from 'vitest'
import type { LandingEvent, Officer, Post, Program, Project } from '@/server/content/schema'
import {
  coreOfficers,
  featuredProjects,
  latestPosts,
  publishedEvents,
  publishedPrograms,
} from '@/server/content/select'
import { upcomingEvents } from '@/features/landing/events/calendar'

const titles = (items: { title: string }[]) => items.map((item) => item.title)

describe('T-02 upcomingEvents', () => {
  const now = Date.parse('2027-01-15T10:00:00+07:00')
  const upcoming = (events: LandingEvent[], at = now) => upcomingEvents(publishedEvents(events), at)
  const event = (
    title: string,
    startAt: string,
    endAt: string,
    published = true,
  ): LandingEvent => ({
    title,
    startAt,
    endAt,
    location: 'Aula',
    url: null,
    published,
  })
  const later = event('nanti', '2027-02-01T09:00:00+07:00', '2027-02-01T10:00:00+07:00')
  const ongoing = event('berjalan', '2027-01-15T09:00:00+07:00', '2027-01-15T11:00:00+07:00')
  const soon = event('segera', '2027-01-16T09:00:00+07:00', '2027-01-16T10:00:00+07:00')

  it('hanya yang berjalan dan akan datang, urut dari terdekat', () => {
    const past = event('lewat', '2027-01-14T09:00:00+07:00', '2027-01-14T10:00:00+07:00')
    const hidden = event('draf', '2027-01-15T12:00:00+07:00', '2027-01-15T13:00:00+07:00', false)
    expect(titles(upcoming([later, past, hidden, soon, ongoing]))).toEqual([
      'berjalan',
      'segera',
      'nanti',
    ])
  })

  it('kegiatan hilang tepat saat waktunya selesai', () => {
    expect(upcoming([ongoing], Date.parse(ongoing.endAt))).toEqual([])
  })

  it('maksimal 3 kegiatan', () => {
    expect(upcoming([later, soon, ongoing, later])).toHaveLength(3)
  })
})

describe('T-03 publishedPrograms', () => {
  const program = (
    title: string,
    startDate: string | null,
    rest: Partial<Program> = {},
  ): Program => ({
    title,
    startDate,
    summary: 'Ringkasan',
    status: 'ONGOING',
    division: 'Divisi',
    image: null,
    imageAlt: '',
    featured: false,
    published: true,
    ...rest,
  })

  it('semua yang terbit tampil: unggulan dulu, lalu yang terbaru', () => {
    const programs = [
      program('tanpa tanggal', null),
      program('lama', '2025-01-01'),
      program('unggulan', '2024-01-01', { featured: true }),
      program('baru', '2026-01-01'),
      program('draf', '2027-01-01', { published: false }),
    ]
    expect(titles(publishedPrograms(programs))).toEqual([
      'unggulan',
      'baru',
      'lama',
      'tanpa tanggal',
    ])
  })

  it('tanggal kosong ditaruh paling akhir', () => {
    const programs = [program('tanpa tanggal', null), program('lama', '2025-01-01')]
    expect(titles(publishedPrograms(programs))).toEqual(['lama', 'tanpa tanggal'])
  })
})

describe('pemilih lain', () => {
  it('karya: unggulan dulu, lalu tahun terbaru, lalu urutan berkas', () => {
    const project = (title: string, year: number, featured = false): Project => ({
      title,
      year,
      featured,
      members: ['Nama'],
      techStack: ['C'],
      image: null,
      imageAlt: '',
      demoUrl: null,
      repoUrl: null,
      published: true,
    })
    const projects = [
      project('a', 2025),
      project('b', 2026),
      project('c', 2026),
      project('d', 2020, true),
    ]
    expect(titles(featuredProjects(projects))).toEqual(['d', 'b', 'c'])
  })

  it('pengurus: sesuai kolom urutan, maksimal 4', () => {
    const officer = (order: number, published = true): Officer => ({
      name: `Nama ${order}`,
      position: 'Jabatan',
      photo: null,
      quote: null,
      instagram: null,
      linkedin: null,
      order,
      published,
    })
    const officers = [officer(5), officer(3), officer(1), officer(0, false), officer(2), officer(4)]
    expect(coreOfficers(officers).map((o) => o.order)).toEqual([1, 2, 3, 4])
  })

  it('berita: tanggal terbaru dulu, semuanya tampil', () => {
    const post = (title: string, publishedAt: string): Post => ({
      title,
      publishedAt,
      category: 'Umum',
      image: null,
      imageAlt: '',
      url: null,
      published: true,
    })
    const posts = [
      post('b', '2026-02-01'),
      post('d', '2025-01-01'),
      post('a', '2026-03-01'),
      post('c', '2026-01-01'),
    ]
    expect(titles(latestPosts(posts))).toEqual(['a', 'b', 'c', 'd'])
  })
})
