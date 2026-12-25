import type { MetadataRoute } from 'next'
import { connection } from 'next/server'
import { appUrl } from '@/server/app-url'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection()
  return [{ url: appUrl().href }]
}
