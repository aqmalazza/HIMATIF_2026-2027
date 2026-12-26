'use server'

import { and, eq, ne } from 'drizzle-orm'
import { defineAction, definePublicAction } from '@/server/action'
import { done, doneAt, fail } from '@/server/action/state'
import { callAuth } from '@/server/auth/call'
import { passwordProblem } from '@/server/auth/password'
import type { CurrentSession } from '@/server/auth/session'
import { signInWithPassword } from '@/server/auth/sign-in'
import { db } from '@/server/db'
import { sessions, users } from '@/server/db/schema'
import { describeDevice } from '@/server/request/origin'
import { ownEntry, signInState } from './result'
import { changePasswordInput, nothing, sessionInput, signInInput } from './schema'

export const signIn = definePublicAction({
  input: signInInput,
  run: async ({ email, password }, origin) =>
    signInState(await signInWithPassword(email, password, origin)),
})

export const signOut = defineAction({
  access: 'signed-in',
  duringSetup: true,
  input: nothing,
  async run(_, { session, audit }) {
    await audit(ownEntry(session, 'account.sign-out'))
    await callAuth((api, headers) => api.signOut({ headers, returnHeaders: true }))
    return doneAt('/asup')
  },
})

export const changePassword = defineAction({
  access: 'signed-in',
  duringSetup: true,
  confirm: 'current',
  input: changePasswordInput,
  async run({ current, next }, { session, audit }) {
    const problem =
      current === next
        ? 'Kata sandi baru harus berbeda dari yang lama.'
        : passwordProblem(next, [session.user.name, session.user.email])
    if (problem) return fail(problem, { next: problem })
    await callAuth((api, headers) =>
      api.changePassword({
        body: { currentPassword: current, newPassword: next, revokeOtherSessions: true },
        headers,
        returnHeaders: true,
      }),
    )
    await db
      .update(users)
      .set({ mustChangePassword: false, temporaryUntil: null })
      .where(eq(users.id, session.user.id))
    await audit(ownEntry(session, 'account.password-change'))
    return done(undefined, 'Kata sandi sudah diganti. Perangkat lain sudah dikeluarkan.')
  },
})

const others = ({ id, user }: CurrentSession) =>
  and(eq(sessions.userId, user.id), ne(sessions.id, id))

export const endSession = defineAction({
  access: 'signed-in',
  input: sessionInput,
  async run({ id }, { session, audit }) {
    const [ended] = await db
      .delete(sessions)
      .where(and(eq(sessions.id, id), others(session)))
      .returning({ userAgent: sessions.userAgent })
    if (!ended) return fail('Perangkat itu sudah keluar.')
    const device = describeDevice(ended.userAgent) ?? 'Perangkat tidak dikenal'
    await audit({ ...ownEntry(session, 'account.session-end'), after: { perangkat: device } })
    return done(undefined, `${device} sudah dikeluarkan.`)
  },
})

export const endOtherSessions = defineAction({
  access: 'signed-in',
  input: nothing,
  async run(_, { session, audit }) {
    const { rowCount } = await db.delete(sessions).where(others(session))
    if (!rowCount) return fail('Tidak ada perangkat lain.')
    await audit({
      ...ownEntry(session, 'account.session-end'),
      after: { perangkat: `${rowCount} perangkat lain` },
    })
    return done(undefined, `${rowCount} perangkat lain sudah dikeluarkan.`)
  },
})
