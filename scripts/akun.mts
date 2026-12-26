// Akun Admin, dijalankan manusia di terminal (MSK-11). Kata sandinya diketik tanpa tampil di layar,
// dan tidak ditulis di mana pun.
//   npm run account:create   membuat akun Admin pertama
//   npm run account:recover  mengganti kata sandi Admin dan mencabut kode dua langkahnya
import { existsSync } from 'node:fs'
import { createInterface } from 'node:readline/promises'
import { Writable } from 'node:stream'
import { z } from 'zod'
import { activeAdmin, createAdmin, recoverAdmin } from '../src/server/auth/admin-account.ts'
import { passwordProblem } from '../src/server/auth/password.ts'

if (existsSync('.env.local')) process.loadEnvFile('.env.local')

let hidden = false
const screen = new Writable({
  write(text, _encoding, done) {
    if (!hidden) process.stdout.write(text)
    done()
  },
})
const terminal = createInterface({ input: process.stdin, output: screen, terminal: true })
const cancelled = new Promise<never>((_, reject) =>
  terminal.once('close', () => reject(new Error('Dibatalkan. Tidak ada yang berubah.'))),
)
// Terminalnya juga ditutup saat selesai, dan itu bukan kesalahan.
cancelled.catch(() => {})

/** Bertanya sampai `check` menerima jawabannya. Pesan salahnya langsung ditampilkan. */
async function ask(question: string, check: (answer: string) => string | null, secret = false) {
  for (;;) {
    if (secret) process.stdout.write(question)
    hidden = secret
    const answer = await Promise.race([terminal.question(secret ? '' : question), cancelled])
    hidden = false
    if (secret) console.log()
    const problem = check(answer)
    if (!problem) return answer
    console.log(`  ${problem}`)
  }
}

async function askPassword(known: string[]) {
  const hint = 'Kata sandi (tidak tampil saat diketik): '
  for (;;) {
    const password = await ask(hint, (text) => passwordProblem(text, known), true)
    const repeated = await ask('Ketik sekali lagi: ', () => null, true)
    if (password === repeated) return password
    console.log('  Kedua kata sandinya berbeda. Ulangi dari awal.')
  }
}

/** Kata sandi yang diketik orang lain hanya sementara, jadi wajib diganti saat pertama masuk. */
async function typedByOther() {
  const answer = await ask('Apakah Anda sendiri pemilik akun ini? (y/t) ', (text) =>
    /^[yt]$/i.test(text.trim()) ? null : 'Jawab y untuk ya, atau t untuk tidak.',
  )
  return answer.trim().toLowerCase() === 't'
}

const commands: Record<string, () => Promise<void>> = {
  async create() {
    const admin = await activeAdmin()
    if (admin) {
      throw new Error(
        `Akun Admin sudah ada: ${admin.name} (${admin.email}). Jika tidak bisa masuk, jalankan: npm run account:recover`,
      )
    }
    const length = (text: string) =>
      /^.{1,120}$/.test(text.trim()) ? null : 'Isi nama lengkapnya.'
    const name = (await ask('Nama lengkap Ketua: ', length)).trim()
    const address = z.string().trim().toLowerCase().pipe(z.email().max(254))
    const email = address.parse(
      await ask('Email untuk masuk: ', (text) =>
        address.safeParse(text).success ? null : 'Isi alamat email yang lengkap.',
      ),
    )
    const mustChangePassword = await typedByOther()
    const password = await askPassword([name, email])
    await createAdmin({ name, email, password, mustChangePassword })
    console.log(`Akun Admin untuk ${name} sudah dibuat. Masuk di /asup.`)
  },

  async recover() {
    const admin = await activeAdmin()
    if (!admin) throw new Error('Belum ada akun Admin. Buat dengan: npm run account:create')
    console.log(`Memulihkan akun Admin: ${admin.name} (${admin.email}).`)
    console.log('Kode dua langkahnya dicabut, dan semua perangkatnya dikeluarkan.')
    const mustChange = await typedByOther()
    await recoverAdmin(admin, await askPassword([admin.name, admin.email]), mustChange)
    console.log(`Akun ${admin.name} sudah dipulihkan. Masuk di /asup.`)
  },
}

try {
  const command = commands[process.argv[2] ?? '']
  if (!command) throw new Error(`Pilih salah satu: ${Object.keys(commands).join(', ')}`)
  if (!process.stdin.isTTY) throw new Error('Jalankan perintah ini langsung di terminal.')
  await command()
} catch (error) {
  process.exitCode = 1
  // Rincian galat database bisa memuat isian, jadi hanya sebab singkatnya yang ditampilkan.
  const { cause, message } = error as Error
  console.error(cause instanceof Error ? `Gagal: ${cause.message || 'database mati'}` : message)
} finally {
  terminal.close()
}
// Sambungan database yang menganggur menahan prosesnya beberapa detik.
process.exit()
