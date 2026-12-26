import { notFound } from 'next/navigation'
import { requireSession } from '@/server/auth/session'

/** Alamat yang tidak ada tetap memakai kerangka dashboard, dan tetap meminta masuk dulu. */
export default async function UnknownPage() {
  await requireSession()
  notFound()
}
