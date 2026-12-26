'use client'

import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { startGrain } from '@/components/background/grain'
import { animateFooter } from '@/components/layout/footer-animation'
import { runWhenIdle } from '@/components/motion/idle-queue'
import { animateReveals } from '@/components/motion/reveal-animation'
import { animateRisingTitles } from '@/components/motion/rising-title-animation'
import { startSmoothScroll } from '@/components/motion/smooth-scroll'
import { animateAbout } from './about/about-animation'
import { arrangeSections } from './arrange'
import { animateGallery } from './gallery/gallery-animation'
import { startLogoStage } from './logo-stage/stage'
import { createInk } from './marquee/ink'
import { animateMarquee } from './marquee/marquee-animation'
import { animateOfficers, animateTree } from './officers/officers-animation'
import { createOpening } from './opening/curtain'
import { animateEvents } from './events/events-animation'
import { animatePosts } from './posts/posts-animation'
import { animatePrograms } from './programs/programs-animation'
import { animateProjects } from './projects/projects-animation'
import { animateServices } from './services/services-animation'
import { animateVision } from './vision/vision-animation'

gsap.registerPlugin(useGSAP, ScrollTrigger)

/** Urutan persiapan seluruh animasi halaman. Tiap animasi punya berkas sendiri. */
export default function Animations() {
  useGSAP(() => {
    const media = gsap.matchMedia()
    // Butiran latar tidak bergerak, jadi tampil juga saat pengunjung memilih gerakan minimal.
    media.add('screen', (context) => runWhenIdle([() => context.add(startGrain)]))
    // "screen" membatalkan animasi saat halaman dicetak, supaya tidak ada isi yang hilang.
    media.add('screen and (prefers-reduced-motion: no-preference)', (context) => {
      const sections = arrangeSections()
      const opening = createOpening(sections.finish)
      const ink = createInk()
      const jobs = [
        startSmoothScroll,
        () => startLogoStage(opening, ink),
        animateAbout,
        () => animateMarquee(ink),
        animateGallery,
        ...sections.jobs,
        animateOfficers,
        animateTree,
        animateVision,
        animatePrograms,
        animateEvents,
        animateProjects,
        animatePosts,
        animateServices,
        animateRisingTitles,
        animateReveals,
        animateFooter,
      ]
      // Lewat context.add, setiap animasi ikut dibersihkan saat halaman ditinggalkan.
      return runWhenIdle(jobs.map((job) => () => context.add(job)))
    })
  })
  return null
}
