import { LandingPage } from '@/features/landing/landing-page'
import { getLandingData } from '@/server/content'

export default async function HomePage() {
  return <LandingPage data={await getLandingData()} />
}
