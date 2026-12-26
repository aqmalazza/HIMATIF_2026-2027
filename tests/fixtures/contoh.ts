import { readFileSync } from 'node:fs'
import type { LandingData } from '@/server/content'
import { contentSchemas } from '@/server/content/schema'
import {
  coreOfficers,
  featuredProjects,
  latestPosts,
  publishedPrograms,
  upcomingEvents,
} from '@/server/content/select'

const read = (file: keyof typeof contentSchemas) =>
  JSON.parse(readFileSync(`tests/fixtures/${file}`, 'utf8'))

/** Data contoh lengkap untuk pengujian, terpisah dari isi situs di content/. */
export function sampleData(now = new Date('2027-01-01T00:00:00+07:00')): LandingData {
  return {
    now,
    site: contentSchemas['site.json'].parse(read('site.json')),
    landing: contentSchemas['landing.json'].parse(read('landing.json')),
    gallery: contentSchemas['gallery.json'].parse(read('gallery.json')),
    profile: contentSchemas['profile.json'].parse(read('profile.json')),
    vision: contentSchemas['vision.json'].parse(read('vision.json')),
    programs: publishedPrograms(contentSchemas['programs.json'].parse(read('programs.json'))),
    events: upcomingEvents(contentSchemas['events.json'].parse(read('events.json')), now),
    projects: featuredProjects(contentSchemas['projects.json'].parse(read('projects.json'))),
    officers: coreOfficers(contentSchemas['officers.json'].parse(read('officers.json'))),
    departments: contentSchemas['departments.json'].parse(read('departments.json')),
    posts: latestPosts(contentSchemas['posts.json'].parse(read('posts.json'))),
  }
}
