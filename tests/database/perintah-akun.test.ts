import { spawn } from 'node:child_process'
import { eq } from 'drizzle-orm'
import { beforeAll, expect, it, vi } from 'vitest'
import { activeAdmin } from '@/server/auth/admin-account'
import { verifyPassword } from '@/server/auth/password'
import { db } from '@/server/db'
import { accounts, auditLog, sessions, twoFactors, users } from '@/server/db/schema'
import { describeDatabase, PASSWORD, resetDatabase } from './bantuan'

// Setiap uji menyalakan program lain dan menghitung kata sandi beberapa kali.
vi.setConfig({ testTimeout: 30_000 })

const NEW_PASSWORD = 'payung hijau mengejar kereta'

/** Anak prosesnya mengira sedang dipakai orang di terminal sungguhan. */
const fakeTerminal = `data:text/javascript,${encodeURIComponent(
  'process.stdin.isTTY = true; process.stdin.setRawMode = () => process.stdin',
)}`

/** Menjalankan perintahnya, lalu mengetik setiap jawaban setelah pertanyaannya tampil. */
function run(command: string, answers: [question: string, answer: string][], terminal = true) {
  const flags = terminal ? ['--import', fakeTerminal] : []
  const child = spawn(process.execPath, [...flags, 'scripts/akun.mts', command])
  let output = ''
  let unread = ''
  const read = (text: Buffer) => {
    output += text
    unread += text
    if (!answers[0] || !unread.includes(answers[0][0])) return
    unread = ''
    child.stdin.write(`${answers.shift()![1]}\r`)
  }
  child.stdout.on('data', read)
  child.stderr.on('data', read)
  return new Promise<{ output: string; code: number | null }>((resolve) =>
    child.on('close', (code) => resolve({ output, code })),
  )
}

const passwordIs = async (userId: string, password: string) => {
  const [account] = await db.select().from(accounts).where(eq(accounts.userId, userId))
  return verifyPassword(password, account!.password!)
}

describeDatabase('MSK-11 akun Admin lewat perintah di server', () => {
  beforeAll(resetDatabase)

  it('menolak dijalankan di luar terminal, karena kata sandinya bisa ikut tersimpan', async () => {
    const { output, code } = await run('create', [], false)
    expect(output).toContain('langsung di terminal')
    expect(code).toBe(1)
  })

  it('membuat akun pertama tanpa menampilkan kata sandinya', async () => {
    const { output, code } = await run('create', [
      ['Nama lengkap', '[CONTOH] Ketua'],
      ['Email', 'bukan email'],
      ['Email', ' Ketua@Contoh.test '],
      ['pemilik akun', 'y'],
      ['Kata sandi', 'pendek'],
      ['Kata sandi', PASSWORD],
      ['sekali lagi', NEW_PASSWORD],
      ['Kata sandi', PASSWORD],
      ['sekali lagi', PASSWORD],
    ])
    expect(output).toContain('sudah dibuat')
    expect(output).toMatch(/alamat email yang lengkap[\s\S]+paling sedikit 15[\s\S]+berbeda/)
    expect(output).not.toMatch(/kuda|payung|pendek\b(?! lebih)/)
    expect(code).toBe(0)

    const admin = (await activeAdmin())!
    expect(admin).toMatchObject({ name: '[CONTOH] Ketua', email: 'ketua@contoh.test' })
    expect(await passwordIs(admin.id, PASSWORD)).toBe(true)
    expect(await db.select().from(users)).toMatchObject([{ mustChangePassword: false }])
  })

  it('PRN-02 menolak membuat akun Admin kedua', async () => {
    const { output, code } = await run('create', [])
    expect(output).toContain('account:recover')
    expect(code).toBe(1)
    expect(await db.$count(users)).toBe(1)
  })

  it('memulihkan akun: kata sandi baru, tanpa kode dua langkah, semua perangkat keluar', async () => {
    const { id: userId } = (await activeAdmin())!
    await db.insert(sessions).values({ userId, token: 'contoh', expiresAt: new Date('2100-01-01') })
    await db.insert(twoFactors).values({ userId, secret: 'contoh', backupCodes: 'contoh' })
    await db.update(users).set({ twoFactorEnabled: true }).where(eq(users.id, userId))

    const { output, code } = await run('recover', [
      ['pemilik akun', 't'],
      ['Kata sandi', NEW_PASSWORD],
      ['sekali lagi', NEW_PASSWORD],
    ])
    expect(output).toContain('sudah dipulihkan')
    expect(output).not.toContain('payung')
    expect(code).toBe(0)

    expect(await passwordIs(userId, NEW_PASSWORD)).toBe(true)
    expect(await db.$count(sessions)).toBe(0)
    expect(await db.$count(twoFactors)).toBe(0)
    // Diketik orang lain, jadi hanya sementara.
    expect(await db.select().from(users)).toMatchObject([
      { mustChangePassword: true, twoFactorEnabled: false },
    ])
  })

  it('tercatat di jejak audit tanpa rahasia', async () => {
    const rows = await db.select().from(auditLog).orderBy(auditLog.id)
    expect(rows).toMatchObject([
      { action: 'account.create', actorId: null, after: { email: 'k•••@contoh.test' } },
      { action: 'account.recover', actorName: 'Pengelola server' },
    ])
    expect(JSON.stringify(rows)).not.toMatch(/kuda|payung|scrypt/)
  })
})
