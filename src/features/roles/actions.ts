'use server'

import { and, eq, ne, sql } from 'drizzle-orm'
import { defineAction } from '@/server/action'
import { done, doneAt, fail, unchanged } from '@/server/action/state'
import { changedOnly } from '@/server/audit/redact'
import { withView } from '@/server/auth/permissions'
import { permissionNames } from '@/server/auth/role-permissions'
import { db } from '@/server/db'
import { rolePermissions, roles, users } from '@/server/db/schema'
import { newRoleInput, roleIdInput, roleInput } from './schema'

const NAME_TAKEN = 'Nama ini sudah dipakai peran lain.'

const isTaken = async (name: string, exceptId?: string) =>
  (await db.$count(
    roles,
    and(sql`lower(${roles.name}) = lower(${name})`, exceptId ? ne(roles.id, exceptId) : undefined),
  )) > 0

/** Peran yang boleh diubah. Peran Admin juga dijaga database (PRN-01). */
async function editableRole(id: string) {
  const [role] = await db
    .select({
      name: roles.name,
      description: roles.description,
      isAdmin: roles.isAdmin,
      permissions: permissionNames,
    })
    .from(roles)
    .where(eq(roles.id, id))
    .for('update')
  return role && !role.isAdmin ? role : null
}

async function replacePermissions(roleId: string, permissions: string[]) {
  await db.delete(rolePermissions).where(eq(rolePermissions.roleId, roleId))
  if (permissions.length === 0) return
  await db.insert(rolePermissions).values(
    permissions.map((name) => {
      const [feature, permission] = name.split('.') as [string, string]
      return { roleId, feature, permission }
    }),
  )
}

export const createRole = defineAction({
  access: 'admin',
  input: newRoleInput,
  async run({ name, description, permissions }, { audit }) {
    if (await isTaken(name)) return fail(NAME_TAKEN, { name: NAME_TAKEN })
    const [role] = await db.insert(roles).values({ name, description }).returning({ id: roles.id })
    const { id } = role!
    await replacePermissions(id, permissions)
    await audit({
      action: 'role.create',
      entity: 'role',
      entityId: id,
      entityName: name,
      after: { name, description, permissions },
    })
    return doneAt(`/dashboard/peran/${id}`)
  },
})

export const updateRole = defineAction({
  access: 'admin',
  input: roleInput,
  async run({ id, ...next }, { audit }) {
    const role = await editableRole(id)
    if (!role) return fail('Peran ini tidak bisa diubah.')
    if (await isTaken(next.name, id)) return fail(NAME_TAKEN, { name: NAME_TAKEN })
    // Diurutkan seperti daftar haknya, supaya urutan di database tidak terhitung sebagai perubahan.
    const saved = { ...role, permissions: withView(role.permissions) }
    const { before, after } = changedOnly(saved, next)
    if (Object.keys(after).length === 0) return unchanged()

    const { name, description, permissions } = next
    await db
      .update(roles)
      .set({ name, description, updatedAt: sql`now()` })
      .where(eq(roles.id, id))
    await replacePermissions(id, permissions)
    await audit({
      action: 'role.update',
      entity: 'role',
      entityId: id,
      entityName: name,
      before,
      after,
    })
    return done(undefined, 'Tersimpan, dan langsung berlaku untuk semua pemakainya.')
  },
})

export const deleteRole = defineAction({
  access: 'admin',
  input: roleIdInput,
  async run({ id }, { audit }) {
    const role = await editableRole(id)
    if (!role) return fail('Peran ini tidak bisa dihapus.')
    const accounts = await db.$count(users, eq(users.roleId, id))
    if (accounts) {
      return fail(`Peran ini masih dipakai ${accounts} akun. Pindahkan dulu ke peran lain.`)
    }
    const { name, description } = role
    await db.delete(roles).where(eq(roles.id, id))
    await audit({
      action: 'role.delete',
      entity: 'role',
      entityId: id,
      entityName: name,
      before: { name, description },
    })
    return doneAt('/dashboard/peran')
  },
})
