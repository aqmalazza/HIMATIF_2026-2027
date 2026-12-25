import { appUrl } from '@/server/app-url'

export function GET() {
  // APP_URL yang salah tulis merusak halaman, jadi situs dilaporkan tidak sehat sejak dipasang.
  appUrl()
  return Response.json({ status: 'ok' }, { headers: { 'Cache-Control': 'no-store' } })
}
