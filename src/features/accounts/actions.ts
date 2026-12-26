'use server'

import { and, eq, ne, sql } from 'drizzle-orm'
import { isoDate } from '@/components/panel/time'
import { defineAction } from '@/server/action'
import { done, fail, unchanged } from '@/server/action/state'
import type { AuditAction } from '@/server/audit/actions'
import { changedOnly } from '@/server/audit/redact'
import { createAccount, resetAccess } from '@/server/auth/account'
import { temporaryPassword } from '@/server/auth/temporary-password'
import { db } from '@/server/db'
import { roles, sessions, users } from '@/server/db/schema'
import { accountIdInput, accountInput, newAccountInput, resetInput } from './schema'

const EMAIL_TAKEN = 'Email ini sudah dipakai akun lain.'
const ROLE_GONE = 'Peran ini tidak bisa dipilih.'
const DATE_PASSED = 'Tanggal ini sudah lewat.'
const NOT_FOUND = 'Akun ini tidak ditemukan.'

/** Akun beserta nama perannya, dikunci sampai perubahannya selesai. */
async function lockAccount(id: string) {
  const [account] = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      active: users.active,
      endsOn: users.endsOn,
      twoFactorEnabled: users.twoFactorEnabled,
      roleId: users.roleId,
      role: roles.name,
      isAdmin: roles.isAdmin,
    })
    .from(users)
    .innerJoin(roles, eq(roles.id, users.roleId))
    .where(eq(users.id, id))
    .for('update', { of: users })
  return account
}

const isTaken = async (email: string, exceptId?: string) =>
  (await db.$count(
    users,
    and(eq(users.email, email), exceptId ? ne(users.id, exceptId) : undefined),
  )) > 0

/** Nama peran yang boleh diberikan. Peran Admin hanya berpindah lewat serah jabatan (PRN-02). */
async function assignableRole(id: string) {
  const [role] = await db
    .select({ name: roles.name })
    .from(roles)
    .where(and(eq(roles.id, id), eq(roles.isAdmin, false)))
  return role?.name
}

const hasPassed = (date: string | null | undefined) => Boolean(date && date < isoDate(new Date()))

const entry = (action: AuditAction, { id, name }: { id: string; name: string }) =>
  ({ action, entity: 'account', entityId: id, entityName: name }) as const

export const addAccount = defineAction({
  access: 'admin',
  input: newAccountInput,
  async run({ name, email, roleId, endsOn }, { audit }) {
    if (await isTaken(email)) return fail(EMAIL_TAKEN, { email: EMAIL_TAKEN })
    const role = await assignableRole(roleId)
    if (!role) return fail(ROLE_GONE, { roleId: ROLE_GONE })
    if (hasPassed(endsOn)) return fail(DATE_PASSED, { endsOn: DATE_PASSED })
    const access = temporaryPassword()
    const id = await createAccount({ name, email, roleId, endsOn, ...access })
    await audit({
      ...entry('account.create', { id, name }),
      after: { name, email, role, ...(endsOn && { endsOn }) },
    })
    return done({ name, email, password: access.password, until: access.temporaryUntil })
  },
})

export const updateAccount = defineAction({
  access: 'admin',
  input: accountInput,
  async run({ id, name, email, roleId, endsOn }, { audit }) {
    const account = await lockAccount(id)
    if (!account) return fail(NOT_FOUND)
    if (account.isAdmin && account.active && (roleId || endsOn))
      return fail('Peran dan masa tugas Ketua hanya berubah lewat serah jabatan.')
    if (await isTaken(email, id)) return fail(EMAIL_TAKEN, { email: EMAIL_TAKEN })
    const role = roleId && roleId !== account.roleId ? await assignableRole(roleId) : account.role
    if (!role) return fail(ROLE_GONE, { roleId: ROLE_GONE })
    if (endsOn !== account.endsOn && hasPassed(endsOn))
      return fail(DATE_PASSED, { endsOn: DATE_PASSED })

    const { before, after } = changedOnly(account, { name, email, role, endsOn })
    if (Object.keys(after).length === 0) return unchanged()
    await db
      .update(users)
      .set({ name, email, roleId, endsOn, updatedAt: sql`now()` })
      .where(eq(users.id, id))
    await audit({ ...entry('account.update', { id, name }), before, after })
    return done(undefined, 'Tersimpan.')
  },
})

export const deactivateAccount = defineAction({
  access: 'admin',
  input: accountIdInput,
  async run({ id }, { audit }) {
    const account = await lockAccount(id)
    if (!account) return fail(NOT_FOUND)
    if (account.isAdmin) return fail('Akun Ketua hanya bisa dinonaktifkan lewat serah jabatan.')
    if (!account.active) return fail('Akun ini sudah nonaktif.')
    await db
      .update(users)
      .set({ active: false, updatedAt: sql`now()` })
      .where(eq(users.id, id))
    // PRN-07: semua perangkatnya langsung keluar.
    await db.delete(sessions).where(eq(sessions.userId, id))
    await audit(entry('account.deactivate', account))
    return done(undefined)
  },
})

export const activateAccount = defineAction({
  access: 'admin',
  input: accountIdInput,
  async run({ id }, { audit }) {
    const account = await lockAccount(id)
    if (!account) return fail(NOT_FOUND)
    if (account.active) return fail('Akun ini sudah aktif.')
    if (account.isAdmin) return fail('Pilih dulu peran lain untuk akun ini, lalu simpan.')
    if (hasPassed(account.endsOn))
      return fail('Masa tugasnya sudah lewat. Ubah dulu tanggalnya, lalu simpan.')
    await db
      .update(users)
      .set({ active: true, updatedAt: sql`now()` })
      .where(eq(users.id, id))
    await audit(entry('account.activate', account))
    return done(undefined)
  },
})

/** Untuk orang yang lupa kata sandinya, atau HP-nya hilang (S-08). */
export const resetPassword = defineAction({
  access: 'admin',
  confirm: 'password',
  input: resetInput,
  async run({ id, removeTwoFactor }, { audit }) {
    const account = await lockAccount(id)
    if (!account) return fail(NOT_FOUND)
    if (account.isAdmin) return fail('Ganti kata sandi Ketua lewat Akun saya.')
    if (!account.active) return fail('Aktifkan dulu akun ini.')
    const access = temporaryPassword()
    await resetAccess(id, { ...access, removeTwoFactor })
    await audit({
      ...entry('account.password-reset', account),
      after: { twoFactorRemoved: removeTwoFactor && account.twoFactorEnabled },
    })
    const { name, email } = account
    return done({ name, email, password: access.password, until: access.temporaryUntil })
  },
})
