import { done, fail, type ActionState } from '@/server/action/state'
import type { AuditEntry } from '@/server/audit'
import type { CurrentSession } from '@/server/auth/session'
import type { SignInResult } from '@/server/auth/sign-in'

export type SignInState = ActionState<{ step: 'done' | 'code' | 'restart' }>

export function signInState(result: SignInResult): SignInState {
  if (result.step === 'refused') return fail(result.message)
  return done({ step: result.step }, result.step === 'restart' ? result.message : undefined)
}

/** Jejak audit untuk perubahan pada akun sendiri. */
export const ownEntry = ({ user }: CurrentSession, action: AuditEntry['action']): AuditEntry => ({
  action,
  entity: 'account',
  entityId: user.id,
  entityName: user.name,
})
