import { and, asc, desc, eq, inArray, sql, type SQL } from 'drizzle-orm'
import { signInActions } from '@/server/audit/actions'
import { requireSession } from '@/server/auth/session'
import { isEnded, isExpired } from '@/server/auth/usable'
import { db } from '@/server/db'
import { auditLog, roles, users } from '@/server/db/schema'
import { matches } from '@/server/db/search'
import { isId } from '@/server/request/id'
import type { AccountFilters } from './schema'

const signIns = inArray(sql`a.action`, signInActions)

const fields = {
  id: users.id,
  name: users.name,
  email: users.email,
  role: { id: roles.id, name: roles.name, isAdmin: roles.isAdmin },
  active: users.active,
  endsOn: users.endsOn,
  mustChangePassword: users.mustChangePassword,
  ended: isEnded,
  expired: isExpired,
  lastSignInAt: sql`(SELECT max(a.at) FROM audit_log a
    WHERE a.actor_id = ${users}.id AND ${signIns})`.mapWith(auditLog.at) as SQL<Date | null>,
}

/** Akun pengurus yang cocok dengan saringannya. Ketua di urutan pertama. */
export async function getAccounts({ cari, peran, status }: AccountFilters) {
  const { user } = await requireSession('admin')
  const accounts = await db
    .select(fields)
    .from(users)
    .innerJoin(roles, eq(roles.id, users.roleId))
    .where(
      and(
        matches(cari, users.name, users.email),
        peran ? eq(roles.id, peran) : undefined,
        status === 'semua' ? undefined : eq(users.active, status === 'aktif'),
      ),
    )
    .orderBy(desc(roles.isAdmin), asc(sql`lower(${users.name})`))
  return accounts.map((account) => ({ ...account, own: account.id === user.id }))
}

export async function getAccount(id: unknown) {
  const { user } = await requireSession('admin')
  if (!isId(id)) return null
  const [account] = await db
    .select({
      ...fields,
      createdAt: users.createdAt,
      temporaryUntil: users.temporaryUntil,
      twoFactorEnabled: users.twoFactorEnabled,
      devices: sql<number>`(SELECT count(*)::int FROM sessions s WHERE s.user_id = ${users}.id
        AND s.expires_at > now() AND s.last_seen_at > now() - interval '1 hour')`,
    })
    .from(users)
    .innerJoin(roles, eq(roles.id, users.roleId))
    .where(eq(users.id, id))
  return account ? { ...account, own: account.id === user.id } : null
}

export type Account = NonNullable<Awaited<ReturnType<typeof getAccount>>>

/** Peran yang bisa diberikan ke sebuah akun. Peran Admin hanya berpindah lewat serah jabatan (PRN-02). */
export async function getRoleOptions() {
  await requireSession('admin')
  return db
    .select({ id: roles.id, name: roles.name })
    .from(roles)
    .where(eq(roles.isAdmin, false))
    .orderBy(asc(sql`lower(${roles.name})`))
}

export type RoleOption = Awaited<ReturnType<typeof getRoleOptions>>[number]
