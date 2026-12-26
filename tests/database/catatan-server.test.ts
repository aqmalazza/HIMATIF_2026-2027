import { format, inspect } from 'node:util'
import { eq } from 'drizzle-orm'
import { beforeAll, expect, it, vi } from 'vitest'
import { signIn } from '@/features/auth/actions'
import { idle } from '@/server/action/state'
import { SESSION_COOKIE } from '@/server/auth/cookie-name'
import { currentSession } from '@/server/auth/session'
import { db } from '@/server/db'
import { users } from '@/server/db/schema'
import { describeError } from '@/server/log'
import { addAccount, asOwner, describeDatabase, PASSWORD, resetDatabase } from './bantuan'
import { form, open } from './peramban'

describeDatabase('AMN-18 catatan server tidak memuat nilai dari database', () => {
  beforeAll(resetDatabase)

  it('galat database ditulis dengan perintahnya, tanpa nilainya', async () => {
    const error = await db
      .select()
      .from(users)
      .where(eq(users.id, 'nilai-rahasia'))
      .catch((error: Error) => error)
    // Pesan aslinya memuat nilainya. Kalau tidak, uji ini tidak membuktikan apa pun.
    expect(error).toHaveProperty('message', expect.stringContaining('nilai-rahasia'))
    for (const text of [inspect(error), format('%o', { error }), describeError(error)]) {
      expect(text).not.toContain('rahasia')
      expect(text).toContain('from "users"')
    }
  })

  it('token sesi tidak ikut tercatat saat databasenya bermasalah', async () => {
    const { email } = await addAccount('ketua@contoh.test')
    const browser = open()
    await signIn(idle, form({ email, password: PASSWORD }))
    const token = browser.jar.get(SESSION_COOKIE)!.value.split('.')[0]!
    await asOwner((client) => client.query('ALTER TABLE sessions RENAME TO sessions_rusak'))

    const lines: string[] = []
    const spy = vi.spyOn(console, 'error').mockImplementation((...parts) => {
      lines.push(format(...parts))
    })
    const error = await currentSession().catch((error: Error) => error)
    spy.mockRestore()
    lines.push(inspect(error))

    expect(lines.join('\n')).toContain('sessions')
    expect(token.length).toBeGreaterThan(20)
    expect(lines.join('\n')).not.toContain(token)
  })
})
