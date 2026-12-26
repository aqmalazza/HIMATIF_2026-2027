import { drizzleAdapter } from '@better-auth/drizzle-adapter'
import { betterAuth } from 'better-auth'
import { APIError } from 'better-auth/api'
import { twoFactor } from 'better-auth/plugins/two-factor'
import { and, eq, gte, isNull, or, sql } from 'drizzle-orm'
import { appUrl } from '../app-url'
import { db } from '../db'
import { accounts, sessions, twoFactors, users, verifications } from '../db/schema'
import { describeError } from '../log'
import { SESSION_COOKIE_PREFIX } from './cookie-name'
import { hashPassword, PASSWORD_MAX, PASSWORD_MIN, verifyPassword } from './password'
import { createRecoveryCodes } from './recovery-code'
import { authSecret } from './secret'

const HOUR = 60 * 60
/** Batas paling lama satu sesi (MSK-08). Batas tanpa kegiatan diperiksa di session.ts. */
const SESSION_LIFETIME = 12 * HOUR

/** Akun aktif yang masa tugasnya belum lewat, dihitung dengan tanggal di Indonesia barat. */
export const isUsable = and(
  eq(users.active, true),
  or(isNull(users.endsOn), gte(users.endsOn, sql`(now() AT TIME ZONE 'Asia/Jakarta')::date`)),
)

function create() {
  return betterAuth({
    appName: 'HIMATIF UNINUS',
    baseURL: appUrl().origin,
    secret: authSecret(),
    database: drizzleAdapter(db, {
      provider: 'pg',
      schema: {
        user: users,
        session: sessions,
        account: accounts,
        verification: verifications,
        twoFactor: twoFactors,
      },
    }),
    // Kolom milik situs ini. Dicatat supaya pemeriksa susunan tabel pustakanya mengenalnya.
    user: { additionalFields: { roleId: { type: 'string', required: true, input: false } } },
    emailAndPassword: {
      enabled: true,
      // Akun hanya dibuat Admin atau perintah di server (PRN-06, MSK-11).
      disableSignUp: true,
      minPasswordLength: PASSWORD_MIN,
      // Pustaka ini menghitung satu emoji sebagai dua huruf. Batas sebenarnya ada di password.ts.
      maxPasswordLength: 2 * PASSWORD_MAX,
      password: {
        hash: hashPassword,
        verify: ({ hash, password }) => verifyPassword(password, hash),
      },
    },
    session: {
      expiresIn: SESSION_LIFETIME,
      disableSessionRefresh: true,
      freshAge: 0,
    },
    databaseHooks: {
      session: {
        create: {
          // Akun yang dinonaktifkan mendapat pesan yang sama dengan kata sandi salah (MSK-05).
          async before({ userId }) {
            const found = await db.$count(users, and(eq(users.id, userId), isUsable))
            if (found === 0) throw new APIError('UNAUTHORIZED', { code: 'ACCOUNT_CLOSED' })
          },
        },
      },
    },
    advanced: {
      cookiePrefix: SESSION_COOKIE_PREFIX,
      // Awalan __Host- sudah mengharuskan HTTPS, jadi awalan bawaan pustakanya dimatikan.
      useSecureCookies: false,
      defaultCookieAttributes: { secure: true, httpOnly: true, sameSite: 'lax', path: '/' },
      database: { generateId: false },
    },
    logger: {
      level: 'error',
      log: (_level, ...parts: unknown[]) =>
        console.error(
          'Pustaka login:',
          ...parts.map((part) => (typeof part === 'string' ? part : describeError(part))),
        ),
    },
    telemetry: { enabled: false },
    plugins: [
      twoFactor({
        issuer: 'HIMATIF UNINUS',
        backupCodeOptions: { customBackupCodesGenerate: createRecoveryCodes },
      }),
    ],
  })
}

let instance: ReturnType<typeof create> | undefined

/**
 * Pustaka login. Alamatnya sengaja tidak dibuka, jadi fungsinya hanya bisa dipanggil dari server
 * (AMN-17). Baru disiapkan saat pertama dipakai, supaya landing page tidak bergantung padanya.
 * Pemanggilannya lewat callAuth di call.ts, yang juga memasang cookie balasannya.
 */
export const auth = () => (instance ??= create())
