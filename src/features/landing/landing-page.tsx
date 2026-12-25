import { Navbar } from '@/components/layout/navbar'
import type { LandingData } from '@/server/content'
import { visibleSections } from './sections'

export function LandingPage({ data }: { data: LandingData }) {
  const links = visibleSections()

  return (
    <>
      <Navbar shortName={data.site.shortName} logo={data.site.logo} links={links} />
      <main>
        <h1>{data.site.name}</h1>
      </main>
    </>
  )
}
