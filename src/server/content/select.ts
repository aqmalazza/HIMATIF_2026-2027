import type { LandingEvent, Officer, Post, Program, Project } from './schema'

const isPublished = (item: { published: boolean }) => item.published

// Yang bertanda unggulan lebih dulu, lalu yang terbaru. Jika sama, urutan di berkas dipertahankan.
const featuredFirst = <T extends { featured: boolean }>(newest: (a: T, b: T) => number) => {
  return (a: T, b: T) => Number(b.featured) - Number(a.featured) || newest(a, b)
}

// Tanggal ISO (2027-01-15) bisa dibandingkan sebagai teks. Tanggal kosong ditaruh paling akhir.
const newestDate = (a: string | null, b: string | null) => (b ?? '').localeCompare(a ?? '')

export const upcomingEvents = (events: LandingEvent[], now: Date, limit = 3) =>
  events
    .filter((e) => e.published && Date.parse(e.endAt) > now.getTime())
    .sort((a, b) => Date.parse(a.startAt) - Date.parse(b.startAt))
    .slice(0, limit)

export const featuredPrograms = (programs: Program[], limit = 3) =>
  programs
    .filter(isPublished)
    .sort(featuredFirst((a, b) => newestDate(a.startDate, b.startDate)))
    .slice(0, limit)

export const featuredProjects = (projects: Project[], limit = 3) =>
  projects
    .filter(isPublished)
    .sort(featuredFirst((a, b) => b.year - a.year))
    .slice(0, limit)

export const coreOfficers = (officers: Officer[], limit = 4) =>
  officers
    .filter(isPublished)
    .sort((a, b) => a.order - b.order)
    .slice(0, limit)

export const latestPosts = (posts: Post[], limit = 3) =>
  posts
    .filter(isPublished)
    .sort((a, b) => newestDate(a.publishedAt, b.publishedAt))
    .slice(0, limit)
