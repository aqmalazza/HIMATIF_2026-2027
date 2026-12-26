import { eq } from 'drizzle-orm'
import { describe, inject } from 'vitest'
import { signIn } from '@/features/auth/actions'
import { idle } from '@/server/action/state'
import { db } from '@/server/db'
import { users } from '@/server/db/schema'
import { addAccount, PASSWORD } from '../isi-database'
import { form, open } from './peramban'

export * from '../isi-database'

/** Kumpulan uji yang butuh PostgreSQL sungguhan (UJI-02). */
export const describeDatabase = describe.skipIf(!inject('databaseReady'))

/** Halaman yang dibuka sebuah tindakan, yang disampaikan Next.js sebagai galat. */
export const openedBy = (action: Promise<unknown>) =>
  action.then(
    (state) => state,
    (error: { digest?: string }) => error.digest?.split(';')[2] ?? Promise.reject(error),
  )

/** Masuk dari peramban baru. */
export async function enter(email: string, password = PASSWORD) {
  const browser = open()
  await signIn(idle, form({ email, password }))
  return browser
}

/** Ketua yang akunnya sudah siap dan sudah masuk. Pindah lagi ke perambannya dengan `open`. */
export async function enterAsAdmin() {
  const admin = await addAccount('ketua@contoh.test')
  const browser = await enter(admin.email)
  // Kode dua langkahnya punya uji sendiri. Dinyalakan setelah masuk supaya kodenya tidak diminta.
  await db.update(users).set({ twoFactorEnabled: true }).where(eq(users.id, admin.id))
  return { ...admin, browser }
}
