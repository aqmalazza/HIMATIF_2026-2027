import type { Metadata } from 'next'
import { LandingPage } from '@/features/landing/landing-page'
import { getLandingData } from '@/server/content'

export const metadata: Metadata = { alternates: { canonical: '/' } }

export default async function HomePage() {
  return <LandingPage data={await getLandingData()} />
}
