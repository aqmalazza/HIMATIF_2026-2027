import { readdirSync } from 'node:fs'
import { eq } from 'drizzle-orm'
import { beforeAll, expect, it, vi } from 'vitest'
import { z } from 'zod'
import { accessOf, defineAction } from '@/server/action'
import { done, fail, idle, unchanged, type ActionState } from '@/server/action/state'
import { db } from '@/server/db'
import { auditLog, users } from '@/server/db/schema'
import { addAccount, describeDatabase, enter, resetDatabase } from './bantuan'
import { form, open } from './peramban'

type Action = (state: ActionState<never>, form: FormData) => Promise<ActionState<unknown>>

const files = readdirSync('src/features', { recursive: true, encoding: 'utf8' }).filter((file) =>
  /(^|[\\/])actions\.ts$/.test(file),
)
/** Semua tindakan di semua fitur, supaya fitur baru otomatis ikut diuji. */
const actions = (
  await Promise.all(
    files.map(async (file) => {
      const exports: Record<string, Action> = await import(
        /* @vite-ignore */
        `../../src/features/${file.replaceAll('\\', '/')}`
      )
      return Object.entries(exports).map(([name, action]) => ({ name, action }))
    }),
  )
).flat()

describeDatabase('AMN-11 satu pintu untuk setiap perubahan', () => {
  beforeAll(async () => {
    await resetDatabase()
    await addAccount('pembaca@contoh.test', [])
  })

  it('menemukan tindakan yang akan diuji', () => {
    expect(actions.length).toBeGreaterThan(5)
  })

  it.each(actions)('$name dibuat lewat pintu dan menolak orang yang belum masuk', async (item) => {
    const access = accessOf(item.action)
    expect(access, 'Buat dengan defineAction.').toBeDefined()
    if (access === 'public') return
    open()
    expect(await item.action(idle, form())).toMatchObject({ status: 'error', expired: true })
  })

  it.each(actions.filter(({ action }) => !['public', 'signed-in'].includes(accessOf(action)!)))(
    '$name menolak peran tanpa hak',
    async ({ action }) => {
      await enter('pembaca@contoh.test')
      expect(await action(idle, form())).toMatchObject({
        message: 'Peran Anda tidak punya hak untuk tindakan ini.',
      })
    },
  )

  const rename = (options: {
    access: 'admin' | 'signed-in'
    record: boolean
    result: 'ok' | 'gagal' | 'sama'
  }) =>
    defineAction({
      access: options.access,
      input: z.object({ name: z.string().min(1, 'Isi nama.') }),
      async run({ name }, { session, audit }) {
        await db.update(users).set({ name }).where(eq(users.id, session.user.id))
        const entry = { entity: 'account', entityName: name }
        if (options.record) await audit({ action: 'account.password-change', ...entry })
        if (options.result === 'sama') return unchanged()
        return options.result === 'ok' ? done(undefined) : fail('Dibatalkan.')
      },
    })
  const run = async (options: Parameters<typeof rename>[0], name = 'Nama baru') => {
    await enter('pembaca@contoh.test')
    const before = await db.$count(auditLog)
    const result = await rename(options)(idle, form({ name }))
    return {
      result,
      saved: await db.$count(users, eq(users.name, name)),
      recorded: (await db.$count(auditLog)) - before,
    }
  }

  it('menolak peran yang salah dan isian yang salah sebelum apa pun berubah', async () => {
    const options = { access: 'admin', record: true, result: 'ok' } as const
    expect(await run(options)).toMatchObject({ result: { status: 'error' }, saved: 0, recorded: 0 })
    expect(await run({ ...options, access: 'signed-in' }, '')).toMatchObject({
      result: { fields: { name: 'Isi nama.' } },
      recorded: 0,
    })
  })

  it('tindakan yang lupa mencatat jejaknya dibatalkan', async () => {
    const quiet = vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(await run({ access: 'signed-in', record: false, result: 'ok' })).toMatchObject({
      result: { message: expect.stringContaining('tidak ada yang tersimpan') },
      saved: 0,
      recorded: 0,
    })
    expect(quiet.mock.calls.join()).toContain('tidak mencatat jejak audit')
    quiet.mockRestore()
  })

  it('tindakan yang gagal di tengah tidak meninggalkan perubahan maupun jejak', async () => {
    const options = { access: 'signed-in', record: true } as const
    expect(await run({ ...options, result: 'gagal' })).toMatchObject({
      result: { message: 'Dibatalkan.' },
      saved: 0,
      recorded: 0,
    })
    expect(await run({ ...options, result: 'ok' })).toMatchObject({ saved: 1, recorded: 1 })
  })

  it('menyimpan tanpa perubahan tidak dianggap lupa mencatat', async () => {
    const options = { access: 'signed-in', record: false, result: 'sama' } as const
    expect(await run(options, 'Nama lain')).toMatchObject({
      result: { status: 'ok', message: 'Tidak ada yang berubah.' },
      saved: 0,
      recorded: 0,
    })
  })
})
