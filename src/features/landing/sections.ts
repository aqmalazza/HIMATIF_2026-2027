import type { SectionLink } from '@/components/layout/section-link'
import type { LandingData } from '@/server/content'

// Section tanpa data disembunyikan, dan tautannya ikut hilang (LP-R2).
export function visibleSections(data: LandingData): SectionLink[] {
  const sections: (SectionLink & { visible: boolean })[] = [
    { id: 'tentang', label: 'Tentang', visible: true },
    {
      id: 'pengurus',
      label: 'Pengurus',
      visible: data.officers.length + data.departments.length > 0,
    },
    { id: 'visi-misi', label: 'Visi Misi', visible: true },
    { id: 'program-kerja', label: 'Program Kerja', visible: data.programs.length > 0 },
    { id: 'kegiatan', label: 'Kegiatan', visible: true },
    { id: 'karya', label: 'Karya', visible: data.projects.length > 0 },
    { id: 'berita', label: 'Berita', visible: data.posts.length > 0 },
    { id: 'layanan', label: 'Layanan', visible: data.landing.services.length > 0 },
  ]
  return sections.filter((section) => section.visible)
}
