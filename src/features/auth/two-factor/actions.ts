'use server'

import { eq } from 'drizzle-orm'
import { encode } from 'uqr'
import { defineAction, definePublicAction } from '@/server/action'
import { done, fail } from '@/server/action/state'
import { callAuth, refusalOf } from '@/server/auth/call'
import { signInWithCode, spendCode } from '@/server/auth/sign-in-code'
import { db } from '@/server/db'
import { twoFactors, users } from '@/server/db/schema'
import { ownEntry, signInState } from '../result'
import { appCodeInput, passwordInput, signInCodeInput } from '../schema'

export const submitCode = definePublicAction({
  input: signInCodeInput,
  run: async ({ kind, code }, origin) => signInState(await signInWithCode(kind, code, origin)),
})

/** Kode QR sebagai jalur SVG, supaya pembuatnya tidak ikut dikirim ke peramban. */
function qrPath(text: string) {
  const { data, size } = encode(text)
  const cells = data.flatMap((row, y) => row.map((dark, x) => (dark ? `M${x} ${y}h1v1h-1z` : '')))
  return { size, path: cells.join('') }
}

/** Kunci baru untuk aplikasi autentikator. Baru berlaku setelah satu kodenya terbukti benar. */
export const startTwoFactor = defineAction({
  access: 'signed-in',
  duringSetup: true,
  // Kode QR-nya harus tetap tampil sampai kodenya dimasukkan.
  keepPage: true,
  confirm: 'password',
  input: passwordInput,
  async run({ password }, { session, audit }) {
    const { id, twoFactorEnabled } = session.user
    if (twoFactorEnabled) {
      await db.delete(twoFactors).where(eq(twoFactors.userId, id))
      await db.update(users).set({ twoFactorEnabled: false }).where(eq(users.id, id))
    }
    const answer = await callAuth((api, headers) =>
      api.enableTwoFactor({ body: { password }, headers, returnHeaders: true }),
    )
    if (answer.method !== 'totp') throw new Error('Cara kode dua langkahnya tidak dikenal.')
    await audit(
      ownEntry(session, twoFactorEnabled ? 'account.two-factor-reset' : 'account.two-factor-start'),
    )
    // Pustakanya menulis spasi sebagai "+", yang tampil apa adanya di aplikasi autentikator.
    const uri = answer.totpURI.replaceAll('+', '%20')
    return done({
      qr: qrPath(uri),
      uri,
      key: new URL(uri).searchParams.get('secret') ?? '',
      recoveryCodes: answer.backupCodes,
    })
  },
})

export const finishTwoFactor = defineAction({
  access: 'signed-in',
  duringSetup: true,
  input: appCodeInput,
  async run({ code }, { session, audit }) {
    if (session.user.twoFactorEnabled) return fail('Kode dua langkah sudah menyala.')
    try {
      await callAuth((api, headers) =>
        api.verifyTOTP({ body: { code }, headers, returnHeaders: true }),
      )
    } catch (error) {
      const message =
        refusalOf(error) === 'INVALID_CODE'
          ? 'Kode ini salah. Pakai kode terbaru, dan pastikan jam di HP Anda otomatis.'
          : 'Mulai lagi dari memindai kode QR.'
      return fail(message, { code: message })
    }
    await spendCode(session.user.id, code)
    await audit(ownEntry(session, 'account.two-factor-enable'))
    return done(undefined, 'Kode dua langkah sudah menyala.')
  },
})

export const renewRecoveryCodes = defineAction({
  access: 'signed-in',
  confirm: 'password',
  input: passwordInput,
  async run({ password }, { session, audit }) {
    if (!session.user.twoFactorEnabled) return fail('Nyalakan dulu kode dua langkah.')
    const { backupCodes } = await callAuth((api, headers) =>
      api.generateBackupCodes({ body: { password }, headers, returnHeaders: true }),
    )
    await audit(ownEntry(session, 'account.recovery-codes-renew'))
    return done({ recoveryCodes: backupCodes }, 'Kode pemulihan yang lama sudah tidak berlaku.')
  },
})
