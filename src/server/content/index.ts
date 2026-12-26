import departmentsJson from '../../../content/departments.json'
import eventsJson from '../../../content/events.json'
import galleryJson from '../../../content/gallery.json'
import landingJson from '../../../content/landing.json'
import officersJson from '../../../content/officers.json'
import postsJson from '../../../content/posts.json'
import profileJson from '../../../content/profile.json'
import programsJson from '../../../content/programs.json'
import projectsJson from '../../../content/projects.json'
import siteJson from '../../../content/site.json'
import visionJson from '../../../content/vision.json'
import { contentSchemas } from './schema'
import {
  coreOfficers,
  featuredPrograms,
  featuredProjects,
  latestPosts,
  upcomingEvents,
} from './select'

export type * from './schema'

// Semua fungsi async supaya sumbernya bisa diganti ke database tanpa mengubah komponen.
export async function getSite() {
  return contentSchemas['site.json'].parse(siteJson)
}

export async function getLanding() {
  return contentSchemas['landing.json'].parse(landingJson)
}

export async function getGallery() {
  return contentSchemas['gallery.json'].parse(galleryJson)
}

export async function getProfile() {
  return contentSchemas['profile.json'].parse(profileJson)
}

export async function getVision() {
  return contentSchemas['vision.json'].parse(visionJson)
}

export async function getFeaturedPrograms() {
  return featuredPrograms(contentSchemas['programs.json'].parse(programsJson))
}

export async function getUpcomingEvents(now = new Date()) {
  return upcomingEvents(contentSchemas['events.json'].parse(eventsJson), now)
}

export async function getFeaturedProjects() {
  return featuredProjects(contentSchemas['projects.json'].parse(projectsJson))
}

export async function getCoreOfficers() {
  return coreOfficers(contentSchemas['officers.json'].parse(officersJson))
}

export async function getDepartments() {
  return contentSchemas['departments.json'].parse(departmentsJson)
}

export async function getLatestPosts() {
  return latestPosts(contentSchemas['posts.json'].parse(postsJson))
}

// Seluruh isi landing page untuk satu permintaan. `now` ikut dikirim supaya hitung mundur
// di server dan di browser mulai dari waktu yang sama.
export async function getLandingData(now = new Date()) {
  const [
    site,
    landing,
    gallery,
    profile,
    vision,
    programs,
    events,
    projects,
    officers,
    departments,
    posts,
  ] = await Promise.all([
    getSite(),
    getLanding(),
    getGallery(),
    getProfile(),
    getVision(),
    getFeaturedPrograms(),
    getUpcomingEvents(now),
    getFeaturedProjects(),
    getCoreOfficers(),
    getDepartments(),
    getLatestPosts(),
  ])
  return {
    now,
    site,
    landing,
    gallery,
    profile,
    vision,
    programs,
    events,
    projects,
    officers,
    departments,
    posts,
  }
}

export type LandingData = Awaited<ReturnType<typeof getLandingData>>
