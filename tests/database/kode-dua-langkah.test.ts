import { eq, sql } from 'drizzle-orm'
import { beforeAll, beforeEach, expect, it } from 'vitest'
import { signIn } from '@/features/auth/actions'
import {
  finishTwoFactor,
  renewRecoveryCodes,
  startTwoFactor,
  submitCode,
} from '@/features/auth/two-factor/actions'
import { idle } from '@/server/action/state'
import { CHALLENGE_COOKIE, SESSION_COOKIE } from '@/server/auth/cookie-name'
import { currentSession } from '@/server/auth/session'
import { db } from '@/server/db'
import { auditLog, loginAttempts, sessions, twoFactors, verifications } from '@/server/db/schema'
import { authenticatorCode } from '../kode-autentikator'
import { addAccount, describeDatabase, PASSWORD, resetDatabase } from './bantuan'
import { form, open } from './peramban'

const enter = () => signIn(idle, form({ email: 'ketua@contoh.test', password: PASSWORD }))
const submit = (code: string, kind = 'app') => submitCode(idle, form({ kind, code }))
const minutesAgo = (minutes: number) => sql`now() - ${minutes} * interval '1 minute'`

/** Kode yang pasti salah: berbeda dari ketiga kode yang sedang berlaku. */
function wrongCode(key: string) {
  const valid = [-30_000, 0, 30_000].map((shift) => authenticatorCode(key, Date.now() + shift))
  return ['000000', '111111', '222222', '333333'].find((code) => !valid.includes(code))!
}

describeDatabase('MSK-07 kode dua langkah', { timeout: 20_000 }, () => {
  let key = ''
  let recoveryCodes: string[] = []

  beforeAll(async () => {
    await resetDatabase()
    await addAccount('ketua@contoh.test')
  })

  beforeEach(async () => {
    open()
    await db.delete(loginAttempts)
    await db.delete(verifications)
    await db.update(twoFactors).set({ lastCode: null, failedVerificationCount: 0 })
  })

  it('wajib untuk Admin sebelum fitur lain bisa dipakai', async () => {
    expect(await enter()).toMatchObject({ data: { step: 'done' } })
    expect((await currentSession())?.setup).toEqual(['two-factor'])
    expect(await renewRecoveryCodes(idle, form({ password: PASSWORD }))).toMatchObject({
      message: 'Selesaikan dulu penyiapan akun Anda.',
    })
  })

  it('baru menyala setelah satu kode dari aplikasi terbukti benar', async () => {
    await enter()
    expect(await startTwoFactor(idle, form({ password: 'kata sandi yang salah' }))).toMatchObject({
      fields: { password: 'Kata sandi ini salah.' },
    })
    const started = await startTwoFactor(idle, form({ password: PASSWORD }))
    if (started.status !== 'ok') throw new Error('Belum mulai')
    ;({ key, recoveryCodes } = started.data)
    // Nama situsnya harus sama di kedua tempat, dan spasinya ditulis %20.
    expect(started.data.uri).toMatch(
      /^otpauth:\/\/totp\/HIMATIF%20UNINUS:.+&issuer=HIMATIF%20UNINUS&/,
    )
    expect(new Set(recoveryCodes).size).toBe(10)
    expect(recoveryCodes.join()).toMatch(/^([a-hjkmnp-z2-9]{5}-[a-hjkmnp-z2-9]{5},?){10}$/)

    expect(await finishTwoFactor(idle, form({ code: wrongCode(key) }))).toMatchObject({
      status: 'error',
    })
    expect((await currentSession())?.setup).toEqual(['two-factor'])
    const code = authenticatorCode(key)
    const spaced = `${code.slice(0, 3)} ${code.slice(3)}`
    expect(await finishTwoFactor(idle, form({ code: spaced }))).toMatchObject({ status: 'ok' })
    expect(await currentSession()).toMatchObject({
      setup: [],
      user: { twoFactorEnabled: true },
    })
  })

  it('kunci dan kode pemulihannya tidak tersimpan sebagai tulisan biasa', async () => {
    const saved = JSON.stringify(await db.select().from(twoFactors))
    expect(saved).not.toContain(key)
    for (const code of recoveryCodes) expect(saved).not.toContain(code)
  })

  it('kata sandi yang benar saja belum cukup untuk masuk', async () => {
    const browser = open()
    await db.delete(sessions)
    expect(await enter()).toMatchObject({ data: { step: 'code' } })
    expect(browser.jar.has(SESSION_COOKIE)).toBe(false)
    expect(await currentSession()).toBeNull()
    expect(await db.$count(sessions)).toBe(0)

    expect(await submit(authenticatorCode(key))).toMatchObject({ data: { step: 'done' } })
    expect((await currentSession())?.role.isAdmin).toBe(true)
    expect(browser.jar.has(CHALLENGE_COOKIE)).toBe(false)
  })

  it('satu kode tidak bisa dipakai dua kali', async () => {
    const code = authenticatorCode(key)
    await enter()
    expect(await submit(code)).toMatchObject({ status: 'ok' })
    const thief = open()
    await enter()
    expect(await submit(code)).toMatchObject({
      message: 'Kode ini baru saja dipakai. Tunggu kode berikutnya.',
    })
    expect(thief.jar.has(SESSION_COOKIE)).toBe(false)
  })

  it('setelah lima kode salah harus mulai lagi, dan setiap salahnya tercatat', async () => {
    const before = await db.$count(auditLog, eq(auditLog.action, 'account.sign-in-failed'))
    await enter()
    for (let i = 0; i < 5; i++) {
      expect(await submit(wrongCode(key))).toMatchObject({ status: 'error' })
    }
    // Kode yang benar pun sudah tidak diterima.
    expect(await submit(authenticatorCode(key))).toMatchObject({ data: { step: 'restart' } })
    expect(await db.$count(auditLog, eq(auditLog.action, 'account.sign-in-failed'))).toBe(
      before + 6,
    )
  })

  it('sepuluh kode salah menahan akunnya 15 menit, lalu bisa dipakai lagi', async () => {
    for (let round = 0; round < 2; round++) {
      await enter()
      for (let i = 0; i < 5; i++) await submit(wrongCode(key))
    }
    await db.delete(loginAttempts)
    await enter()
    expect(await submit(authenticatorCode(key))).toMatchObject({
      message: 'Kodenya terlalu sering salah. Coba masuk lagi 15 menit lagi.',
    })
    await db.update(twoFactors).set({ lockedUntil: minutesAgo(1) })
    expect(await submit(authenticatorCode(key))).toMatchObject({ data: { step: 'done' } })
  })

  it('kode pemulihan hanya bisa dipakai satu kali', async () => {
    const [code] = recoveryCodes
    await enter()
    expect(await submit(code!.toUpperCase().replace('-', ' '), 'recovery')).toMatchObject({
      data: { step: 'done' },
    })
    const [row] = await db
      .select({ action: auditLog.action })
      .from(auditLog)
      .orderBy(sql`id DESC`)
      .limit(1)
    expect(row?.action).toBe('account.recovery-code-use')
    open()
    await enter()
    expect(await submit(code!, 'recovery')).toMatchObject({
      message: 'Kode pemulihan ini salah atau sudah pernah dipakai.',
    })
  })

  it('kode pemulihan baru menggantikan semua yang lama', async () => {
    await enter()
    await submit(authenticatorCode(key))
    const renewed = await renewRecoveryCodes(idle, form({ password: PASSWORD }))
    if (renewed.status !== 'ok') throw new Error('Gagal membuat ulang')
    open()
    await enter()
    expect(await submit(recoveryCodes[1]!, 'recovery')).toMatchObject({ status: 'error' })
    expect(await submit(renewed.data.recoveryCodes[1]!, 'recovery')).toMatchObject({
      status: 'ok',
    })
  })

  it('waktu memasukkan kode habis setelah sepuluh menit', async () => {
    await enter()
    await db.update(verifications).set({ expiresAt: minutesAgo(1) })
    expect(await submit(authenticatorCode(key))).toMatchObject({ data: { step: 'restart' } })
  })

  it('mengganti aplikasi membuat kunci lama tidak berlaku', async () => {
    await enter()
    await submit(authenticatorCode(key))
    const started = await startTwoFactor(idle, form({ password: PASSWORD }))
    if (started.status !== 'ok') throw new Error('Belum mulai')
    expect(started.data.key).not.toBe(key)
    expect((await currentSession())?.setup).toEqual(['two-factor'])
    expect(await finishTwoFactor(idle, form({ code: wrongCode(started.data.key) }))).toMatchObject({
      status: 'error',
    })
    const code = authenticatorCode(started.data.key)
    expect(await finishTwoFactor(idle, form({ code }))).toMatchObject({ status: 'ok' })
  })
})
