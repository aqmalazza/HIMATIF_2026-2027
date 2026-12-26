import { z } from 'zod'

const text = (min: number, max: number) => z.string().trim().min(min).max(max)
const image = z.string().startsWith('/images/').nullable()
const link = z.url({ protocol: /^https$/ }).nullable()
const dateTime = z.iso.datetime({ offset: true }) // contoh: 2027-01-15T09:00:00+07:00
const published = z.boolean().default(true)
// Alamat di dalam situs sendiri. "//situs-lain.com" ditolak karena browser membacanya sebagai situs lain.
const internalPath = z
  .string()
  .regex(/^\/(?![/\\])/, 'Alamat harus diawali satu garis miring, contoh: /aspirasi')

export const siteSchema = z.strictObject({
  name: text(3, 120),
  shortName: text(2, 20),
  headerName: text(3, 60), // baris kedua di header, di bawah nama kabinet
  campus: text(3, 120),
  description: text(20, 160),
  logo: image,
  contact: z.strictObject({
    address: text(5, 200).nullable(),
    email: z.email().nullable(),
    // Nomor resmi himpunan, bukan nomor pribadi (BHN-05). Contoh: +62 812-3456-7890
    whatsapp: z
      .string()
      .regex(/^\+62 \d{3}-\d{3,4}-\d{3,5}$/, 'Tulis seperti +62 812-3456-7890')
      .nullable(),
    officeHours: text(3, 80).nullable(),
    mapsUrl: link,
  }),
  social: z.strictObject({
    instagram: link,
    tiktok: link,
    youtube: link,
    linkedin: link,
    github: link,
  }),
})

/** Section landing page yang bisa disembunyikan sementara tanpa menghapus isinya. */
const sectionIds = ['pengurus', 'program-kerja', 'karya', 'berita', 'layanan'] as const

export const landingSchema = z.strictObject({
  // Saklar section. Yang ditulis di sini tidak tampil di halaman maupun di menu.
  hiddenSections: z.array(z.enum(sectionIds)).default([]),
  opening: z.array(text(2, 14)).length(3), // tiga kata di tirai pembuka
  heroSentence: text(10, 140),
  marquee: text(3, 30), // teks besar yang berjalan setelah section Tentang
  services: z
    .array(
      z.strictObject({
        title: text(3, 40),
        description: text(10, 100),
        preview: z.enum(['aspirasi', 'materi', 'surat', 'peluang']), // peragaan di kartunya
        href: internalPath.nullable(), // null = tampil "Segera hadir"
      }),
    )
    .max(4),
})

export const gallerySchema = z.strictObject({
  sentences: z.array(text(3, 60)).length(2), // tampil bergantian di atas foto utama
  // Foto pertama menjadi foto utama. Susunannya untuk tepat tujuh foto. Kosong = galeri tidak tampil.
  photos: z
    .array(z.strictObject({ src: image.unwrap(), alt: text(5, 160) }))
    .refine(({ length }) => length === 0 || length === 7, 'Isi tepat 7 foto, atau kosongkan.'),
})

export const profileSchema = z.strictObject({
  summary: text(40, 500),
  cabinetName: text(3, 60).nullable(),
  cabinetLogo: image,
  periodLabel: text(4, 20).nullable(),
  foundedYear: z.int().min(1945).nullable(),
  officerCount: z.int().min(0).nullable(),
  programCount: z.int().min(0).nullable(),
})

export const visionSchema = z.strictObject({
  vision: text(20, 400),
  missions: z
    .array(
      z.strictObject({
        keyword: text(3, 20), // satu kata dari kalimat misinya, tampil sebagai judul
        text: text(10, 240),
      }),
    )
    .min(1)
    .max(6),
})

export const programSchema = z.strictObject({
  title: text(5, 120),
  summary: text(20, 200),
  status: z.enum(['PLANNED', 'ONGOING', 'DONE', 'CANCELLED']),
  division: text(2, 60),
  image,
  imageAlt: z.string().default(''),
  featured: z.boolean().default(false),
  startDate: z.iso.date().nullable(),
  published,
})

export const eventSchema = z
  .strictObject({
    title: text(5, 120),
    startAt: dateTime,
    endAt: dateTime,
    location: text(3, 120),
    url: link,
    published,
  })
  .refine((e) => Date.parse(e.endAt) > Date.parse(e.startAt), {
    path: ['endAt'],
    message: 'Waktu selesai harus setelah waktu mulai.',
  })

export const projectSchema = z.strictObject({
  title: text(3, 80),
  members: z.array(text(2, 80)).min(1).max(10),
  techStack: z.array(text(1, 30)).min(1).max(10),
  year: z.int().min(2000),
  image,
  imageAlt: z.string().default(''),
  demoUrl: link,
  repoUrl: link,
  featured: z.boolean().default(false),
  published,
})

export const officerSchema = z.strictObject({
  name: text(2, 80),
  position: text(2, 60),
  photo: image,
  quote: text(3, 140).nullable(),
  instagram: link,
  linkedin: link,
  order: z.int().min(0),
  published,
})

const personSchema = z.strictObject({ name: text(2, 80), photo: image })

export const departmentSchema = z.strictObject({
  name: text(5, 80), // tanpa kata "Departement"
  shortName: text(2, 16),
  head: personSchema,
  divisions: z
    .array(z.strictObject({ name: text(3, 80), members: z.array(personSchema).min(1).max(12) }))
    .min(1)
    .max(4),
})

export const postSchema = z.strictObject({
  title: text(10, 140),
  category: text(3, 30),
  publishedAt: z.iso.date(),
  image,
  imageAlt: z.string().default(''),
  url: link, // tautan sumber, misalnya unggahan Instagram
  published,
})

// Semua objek memakai strictObject: kolom yang salah ketik ditolak, bukan diabaikan.
// Pasangan berkas di content/ dan skemanya. Dipakai pintu data dan pemeriksa sebelum build.
export const contentSchemas = {
  'site.json': siteSchema,
  'landing.json': landingSchema,
  'gallery.json': gallerySchema,
  'profile.json': profileSchema,
  'vision.json': visionSchema,
  'programs.json': z.array(programSchema),
  'events.json': z.array(eventSchema),
  'projects.json': z.array(projectSchema),
  'officers.json': z.array(officerSchema),
  'departments.json': z.array(departmentSchema),
  'posts.json': z.array(postSchema),
}

export type Site = z.infer<typeof siteSchema>
export type Landing = z.infer<typeof landingSchema>
export type Gallery = z.infer<typeof gallerySchema>
export type Profile = z.infer<typeof profileSchema>
export type Vision = z.infer<typeof visionSchema>
export type Program = z.infer<typeof programSchema>
export type LandingEvent = z.infer<typeof eventSchema>
export type Project = z.infer<typeof projectSchema>
export type Officer = z.infer<typeof officerSchema>
export type Person = z.infer<typeof personSchema>
export type Department = z.infer<typeof departmentSchema>
export type Post = z.infer<typeof postSchema>
