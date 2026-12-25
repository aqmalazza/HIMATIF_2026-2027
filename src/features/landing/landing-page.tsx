import { Navbar } from '@/components/layout/navbar'
import type { LandingData } from '@/server/content'
import { About } from './about'
import { Hero } from './hero'
import { visibleSections } from './sections'

export function LandingPage({ data }: { data: LandingData }) {
  const links = visibleSections()

  return (
    <>
      <Navbar shortName={data.site.shortName} logo={data.site.logo} links={links} />
      <main>
        <Hero site={data.site} landing={data.landing} showPrograms={false} />
        <About profile={data.profile} />
      </main>
    </>
  )
}
