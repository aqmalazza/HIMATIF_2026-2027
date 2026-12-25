export type SectionLink = { id: string; label: string; isButton?: boolean }

// Section tanpa data disembunyikan, dan tautannya ikut hilang (LP-R2).
export function visibleSections(): SectionLink[] {
  const sections: (SectionLink & { visible: boolean })[] = [
    { id: 'tentang', label: 'Tentang', visible: true },
  ]
  return sections.filter((section) => section.visible)
}
