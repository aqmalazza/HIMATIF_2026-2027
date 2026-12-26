import { refresh } from 'next/cache'
import { redirect, RedirectType, unstable_rethrow } from 'next/navigation'
import type { z } from 'zod'
import { writeAudit, type AuditEntry } from '../audit'
import { confirmPassword } from '../auth/confirm'
import { can, type Access } from '../auth/permissions'
import { currentSession, type CurrentSession } from '../auth/session'
import { inTransaction } from '../db'
import { describeError } from '../log'
import { requestOrigin } from '../request'
import type { Origin } from '../request/origin'
import { fail, type ActionState } from './state'

type Action<Data> = (state: ActionState<Data>, form: FormData) => Promise<ActionState<Data>>

export type ActionContext = {
  session: CurrentSession
  origin: Origin
  audit: (entry: AuditEntry) => Promise<void>
}

const doors = new Map<unknown, Access | 'public'>()

/** Syarat sebuah tindakan, atau undefined jika dibuat tanpa pintu. Dipakai uji otomatis (AMN-11). */
export const accessOf = (action: unknown) => doors.get(action)

/** Membatalkan transaksi sambil membawa jawaban untuk pengguna. */
class Rejected<Data> extends Error {
  constructor(readonly state: ActionState<Data>) {
    super('Transaksi dibatalkan.')
  }
}

/**
 * Satu-satunya pintu untuk mengubah data (AMN-11): masuk, hak, isi, lalu perubahan dan jejak auditnya
 * dalam satu transaksi. Jika `run` mengembalikan kegagalan, atau lupa mencatat jejaknya, tidak ada
 * yang tersimpan.
 */
export function defineAction<Schema extends z.ZodType, Data = undefined>(options: {
  access: Access
  input: Schema
  /** Boleh dijalankan sebelum akunnya siap, misalnya mengganti kata sandi sementara. */
  duringSetup?: boolean
  /** Halamannya tidak digambar ulang, untuk tindakan yang masih punya langkah berikutnya. */
  keepPage?: boolean
  /** Isian berisi kata sandi pengguna, yang harus benar sebelum tindakannya dijalankan (MSK-09). */
  confirm?: keyof z.output<Schema> & string
  run: (input: z.output<Schema>, context: ActionContext) => Promise<ActionState<Data>>
}): Action<Data> {
  return open(options.access, async (form) => {
    const session = await currentSession()
    if (!session) {
      const message = 'Sesi Anda sudah berakhir. Masuk lagi untuk melanjutkan.'
      return { ...fail(message), expired: true }
    }
    if (session.setup.length && !options.duringSetup)
      return fail('Selesaikan dulu penyiapan akun Anda.')
    if (!can(session, options.access)) return fail('Peran Anda tidak punya hak untuk tindakan ini.')
    const input = read(options.input, form)
    if ('status' in input) return input

    const origin = await requestOrigin()
    if (options.confirm) {
      const password = String(input.data[options.confirm])
      const problem = await confirmPassword(session, password, origin)
      if (problem) return fail(problem, { [options.confirm]: problem })
    }
    const actor = { id: session.user.id, name: session.user.name, role: session.role.name }
    let recorded = false
    const audit = async (entry: AuditEntry) => {
      await writeAudit(actor, origin, entry)
      recorded = true
    }
    const result = await inTransaction(async () => {
      const result = await options.run(input.data, { session, origin, audit })
      const kept = result.status === 'ok' && !result.unchanged
      if (!kept) throw new Rejected(result)
      if (!recorded) throw new Error('Tindakan ini tidak mencatat jejak audit.')
      return result
    })
    if (result.status === 'ok' && result.to) redirect(result.to, RedirectType.replace)
    // Halaman yang sedang terbuka langsung menampilkan data terbaru.
    if (!options.keepPage) refresh()
    return result
  })
}

/** Untuk tindakan sebelum masuk, yaitu login. Transaksi dan jejaknya diatur tindakannya sendiri. */
export function definePublicAction<Schema extends z.ZodType, Data = undefined>(options: {
  input: Schema
  run: (input: z.output<Schema>, origin: Origin) => Promise<ActionState<Data>>
}): Action<Data> {
  return open('public', async (form) => {
    const input = read(options.input, form)
    return 'status' in input ? input : options.run(input.data, await requestOrigin())
  })
}

function open<Data>(
  access: Access | 'public',
  run: (form: FormData) => Promise<ActionState<Data>>,
): Action<Data> {
  const action: Action<Data> = async (_state, form) => {
    try {
      return await run(form)
    } catch (error) {
      if (error instanceof Rejected) return error.state as ActionState<Data>
      // redirect() dan notFound() bekerja dengan melempar, jadi harus diteruskan.
      unstable_rethrow(error)
      console.error('Tindakan gagal.', describeError(error))
      return fail('Terjadi gangguan, dan tidak ada yang tersimpan. Coba lagi sebentar lagi.')
    }
  }
  doors.set(action, access)
  return action
}

function read<Schema extends z.ZodType>(schema: Schema, form: FormData) {
  const result = schema.safeParse(Object.fromEntries(form))
  if (result.success) return { data: result.data }
  const fields: Record<string, string> = {}
  for (const issue of result.error.issues) fields[String(issue.path[0] ?? '')] ??= issue.message
  return fail('Periksa lagi isian yang ditandai.', fields)
}
