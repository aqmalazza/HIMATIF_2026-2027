import { eq, sql } from 'drizzle-orm'
import { cookies, headers } from 'next/headers'
import { notFound, redirect } from 'next/navigation'
import { cache } from 'react'
import { db } from '../db'
import { rolePermissions, roles, sessions, users } from '../db/schema'
import { SESSION_COOKIE } from './cookie-name'
import { auth, isUsable } from './library'
import { can, type Access } from './permissions'
import { returnPath } from './return-path'

export type CurrentSession = {
  id: string
  user: { id: string; name: string; email: string; twoFactorEnabled: boolean }
  role: { id: string; name: string; isAdmin: boolean }
  permissions: ReadonlySet<string>
  /** Langkah yang harus diselesaikan sebelum dashboard bisa dipakai. */
  setup: 'password' | 'two-factor' | null
}

/**
 * Sesi yang sedang berjalan beserta haknya, dibaca dari database di setiap permintaan. Karena itu
 * perubahan hak dan akun yang dinonaktifkan langsung berlaku (PRN-07).
 */
export const currentSession = cache(async (): Promise<CurrentSession | null> => {
  if (!(await cookies()).has(SESSION_COOKIE)) return null
  const found = await auth().api.getSession({ headers: await headers() })
  if (!found) return null

  const [row] = await db
    .select({
      id: sessions.id,
      user: {
        id: users.id,
        name: users.name,
        email: users.email,
        twoFactorEnabled: users.twoFactorEnabled,
      },
      role: { id: roles.id, name: roles.name, isAdmin: roles.isAdmin },
      mustChangePassword: users.mustChangePassword,
      permissions: sql<string[]>`ARRAY(
        SELECT ${rolePermissions.feature} || '.' || ${rolePermissions.permission}
        FROM ${rolePermissions} WHERE ${rolePermissions.roleId} = ${roles.id})`,
      usable: sql<boolean>`${isUsable} AND ${sessions.lastSeenAt} > now() - interval '1 hour'`,
      seenLately: sql<boolean>`${sessions.lastSeenAt} > now() - interval '1 minute'`,
    })
    .from(sessions)
    .innerJoin(users, eq(users.id, sessions.userId))
    .innerJoin(roles, eq(roles.id, users.roleId))
    .where(eq(sessions.id, found.session.id))
  if (!row) return null

  const own = eq(sessions.id, row.id)
  if (!row.usable) {
    await db.delete(sessions).where(own)
    return null
  }
  if (!row.seenLately)
    await db
      .update(sessions)
      .set({ lastSeenAt: sql`now()` })
      .where(own)

  const needsTwoFactor = row.role.isAdmin && !row.user.twoFactorEnabled
  return {
    id: row.id,
    user: row.user,
    role: row.role,
    permissions: new Set(row.permissions),
    setup: row.mustChangePassword ? 'password' : needsTwoFactor ? 'two-factor' : null,
  }
})

/**
 * Pintu setiap halaman dan pembacaan data dashboard (AMN-10). Dipanggil di halamannya, bukan hanya di
 * layout, karena layout tidak dijalankan ulang saat berpindah halaman.
 */
export async function requireSession(access: Access = 'signed-in') {
  const session = await signedIn()
  if (session.setup) redirect('/dashboard/mulai')
  if (!can(session, access)) notFound()
  return session
}

/** Untuk halaman penyiapan akun saja. */
export async function requireSetup() {
  const session = await signedIn()
  if (!session.setup) redirect('/dashboard')
  return { ...session, setup: session.setup }
}

async function signedIn() {
  const session = await currentSession()
  if (session) return session
  const path = returnPath((await headers()).get('x-path'))
  redirect(path === '/dashboard' ? '/asup' : `/asup?ke=${encodeURIComponent(path)}`)
}
