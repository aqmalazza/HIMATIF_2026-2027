import { Footer } from '@/components/layout/footer'
import { Navbar } from '@/components/layout/navbar/navbar'
import type { LandingData } from '@/server/content'
import { About } from './about/about'
import { Events } from './events/events'
import { formatYear } from './format'
import { Gallery } from './gallery/gallery'
import { Hero } from './hero/hero'
import { LogStream } from './hero/log-stream'
import { LogoCanvas } from './logo-stage/logo-stage'
import { Marquee } from './marquee/marquee'
import { Motion } from './motion'
import { Opening } from './opening/opening'
import { Officers } from './officers/officers'
import { Posts } from './posts/posts'
import { Programs } from './programs/programs'
import { Projects } from './projects/projects'
import { visibleSections } from './sections'
import { Services } from './services/services'
import { Vision } from './vision/vision'

export function LandingPage({ data }: { data: LandingData }) {
  const links = visibleSections(data)
  const isVisible = (id: string) => links.some((link) => link.id === id)

  return (
    <>
      <Opening
        logo={data.site.logo}
        cabinetLogo={data.profile.cabinetLogo}
        words={data.landing.opening}
      />
      <Navbar
        title={data.profile.cabinetName ?? data.site.shortName}
        subtitle={data.site.headerName}
        logo={data.site.logo}
        cabinetLogo={data.profile.cabinetLogo}
        links={links}
      />
      <main>
        <div aria-hidden="true" className="cahaya" />
        <LogStream />
        <LogoCanvas />
        <Hero site={data.site} profile={data.profile} />
        <About profile={data.profile} sentence={data.landing.heroSentence} />
        <Marquee text={data.landing.marquee} />
        {data.gallery.photos.length > 0 && <Gallery gallery={data.gallery} />}
        {isVisible('pengurus') && (
          <Officers
            site={data.site}
            profile={data.profile}
            officers={data.officers}
            departments={data.departments}
          />
        )}
        <Vision vision={data.vision} />
        {isVisible('program-kerja') && <Programs programs={data.programs} />}
        <Events events={data.events} now={data.now} instagram={data.site.social.instagram} />
        {isVisible('karya') && <Projects projects={data.projects} />}
        {isVisible('berita') && <Posts posts={data.posts} />}
        {isVisible('layanan') && (
          <Services services={data.landing.services} email={data.site.contact.email} />
        )}
      </main>
      <Footer site={data.site} links={links} year={formatYear(data.now)} />
      <Motion />
    </>
  )
}
