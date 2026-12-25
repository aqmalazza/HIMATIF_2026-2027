import type { MetadataRoute } from 'next'
import { connection } from 'next/server'
import { appUrl } from '@/server/app-url'

export default async function robots(): Promise<MetadataRoute.Robots> {
  await connection()
  return { rules: { userAgent: '*', allow: '/' }, sitemap: appUrl('/sitemap.xml').href }
}
