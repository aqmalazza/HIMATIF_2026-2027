import { appUrl } from '@/server/app-url'
import { getSite } from '@/server/content'

const validFor = 180 * 24 * 60 * 60 * 1000

/** Alamat untuk melaporkan celah keamanan, dengan susunan dari RFC 9116. */
export async function GET() {
  const { email } = (await getSite()).contact
  if (!email) return new Response(null, { status: 404 })

  const lines = [
    `Contact: mailto:${email}`,
    `Expires: ${new Date(Date.now() + validFor).toISOString()}`,
    'Preferred-Languages: id, en',
    `Canonical: ${appUrl('/.well-known/security.txt').href}`,
  ]
  return new Response(`${lines.join('\n')}\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  })
}
