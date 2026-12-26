import { and, asc, count, desc, eq, sql } from 'drizzle-orm'
import { permissionNames } from '@/server/auth/role-permissions'
import { requireSession } from '@/server/auth/session'
import { db } from '@/server/db'
import { roles, users } from '@/server/db/schema'
import { isId } from '@/server/request/id'

const fields = {
  id: roles.id,
  name: roles.name,
  description: roles.description,
  isAdmin: roles.isAdmin,
  permissions: permissionNames,
}

/** Semua peran beserta banyaknya akun aktif yang memakainya. Admin di urutan pertama. */
export async function getRoles() {
  await requireSession('admin')
  return db
    .select({ ...fields, accounts: count(users.id) })
    .from(roles)
    .leftJoin(users, and(eq(users.roleId, roles.id), eq(users.active, true)))
    .groupBy(roles.id)
    .orderBy(desc(roles.isAdmin), asc(sql`lower(${roles.name})`))
}

/** Satu peran yang bisa diubah, beserta pemakainya. Peran Admin tidak pernah bisa (PRN-01). */
export async function getRole(id: unknown) {
  await requireSession('admin')
  if (!isId(id)) return null
  const [role] = await db.select(fields).from(roles).where(eq(roles.id, id))
  if (!role || role.isAdmin) return null
  const accounts = await db
    .select({ id: users.id, name: users.name, active: users.active })
    .from(users)
    .where(eq(users.roleId, id))
    .orderBy(desc(users.active), asc(users.name))
  return { ...role, accounts }
}
