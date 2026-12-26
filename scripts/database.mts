// Menyiapkan PostgreSQL (S-09, AMN-12). Dipakai lewat npm:
//   npm run db:start    membuat dan menyalakan database percobaan di .data/, port 5433
//   npm run db:stop     mematikannya
//   npm run db:setup    menyiapkan server PostgreSQL yang sudah jalan (GitHub dan server kampus)
//   npm run db:migrate  menjalankan perubahan tabel yang belum pernah dijalankan
import { spawnSync } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import { appendFileSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { Client } from 'pg'
import { migrate } from '../src/server/db/migrate.ts'

const PORT = 5433
const folder = resolve('.data/postgres')
/** Akun pemilik tabel sengaja tidak ditaruh di .env.local, karena berkas itu dibaca situs. */
const ownerFile = '.data/pemilik.env'
/** Uji memakai database sendiri, jadi isi database sehari-hari tidak pernah ikut terhapus. */
const testDatabases = ['himatif_unit', 'himatif_e2e']

for (const file of ['.env.local', ownerFile]) if (existsSync(file)) process.loadEnvFile(file)

function setting(name: string) {
  const value = process.env[name]
  if (!value) throw new Error(`${name} belum diisi. Contohnya ada di .env.example.`)
  return new URL(value)
}

async function withClient<T>(url: URL | undefined, run: (client: Client) => Promise<T>) {
  // Tanpa alamat, pg membaca PGHOST, PGUSER, dan PGPASSWORD.
  const client = new Client(url ? { connectionString: url.href } : {})
  await client.connect()
  try {
    return await run(client)
  } finally {
    await client.end()
  }
}

const withDatabase = (url: URL, name: string) => new URL(`/${name}`, url)

/** Dua akun: pemilik tabel untuk rilis, dan aplikasi yang haknya terbatas. */
async function setup(withTests = process.argv.includes('--uji')) {
  const admin = process.env.DATABASE_ADMIN_URL ? setting('DATABASE_ADMIN_URL') : undefined
  const owner = setting('DATABASE_OWNER_URL')
  const app = setting('DATABASE_URL')
  // Hak di berkas migrasi ditulis untuk nama ini.
  if (app.username !== 'himatif_app' || owner.username === app.username) {
    throw new Error('DATABASE_URL harus memakai akun himatif_app, bukan akun pemilik tabel.')
  }
  const names = [app.pathname.slice(1), ...(withTests ? testDatabases : [])]
  await withClient(admin, async (client) => {
    for (const { username, password } of [owner, app]) {
      const role = client.escapeIdentifier(username)
      const { rowCount } = await client.query('SELECT 1 FROM pg_roles WHERE rolname = $1', [
        username,
      ])
      if (!rowCount) await client.query(`CREATE ROLE ${role}`)
      const secret = password ? client.escapeLiteral(decodeURIComponent(password)) : 'NULL'
      await client.query(`ALTER ROLE ${role} LOGIN PASSWORD ${secret}`)
    }
    for (const name of new Set(names)) {
      const { rowCount } = await client.query('SELECT 1 FROM pg_database WHERE datname = $1', [
        name,
      ])
      const database = client.escapeIdentifier(name)
      if (!rowCount) {
        await client.query(`CREATE DATABASE ${database} OWNER ${client.escapeIdentifier(owner.username)}
          TEMPLATE template0 ENCODING 'UTF8' LOCALE_PROVIDER builtin BUILTIN_LOCALE 'C.UTF-8'
          LC_COLLATE 'C' LC_CTYPE 'C'`)
      }
      await client.query(`REVOKE ALL ON DATABASE ${database} FROM PUBLIC`)
      await client.query(
        `GRANT CONNECT ON DATABASE ${database} TO ${client.escapeIdentifier(app.username)}`,
      )
    }
  })
  for (const name of new Set(names)) {
    await withClient(withDatabase(owner, name), async (client) => {
      const role = client.escapeIdentifier(app.username)
      // Skema public milik pemilik database, jadi hanya akun itu yang bisa menambah tabel.
      await client.query('REVOKE ALL ON SCHEMA public FROM PUBLIC')
      await client.query(`GRANT USAGE ON SCHEMA public TO ${role}`)
      report(name, await migrate(client))
    })
  }
}

const report = (name: string, added: string[]) =>
  console.log(`${name}: ${added.length ? `menjalankan ${added.join(', ')}` : 'sudah terbaru'}`)

function postgres(program: string, args: string[]) {
  const windows = process.platform === 'win32'
  const bin = process.env.PG_BIN ?? (windows ? 'C:\\Program Files\\PostgreSQL\\18\\bin' : '')
  const path = bin ? join(bin, windows ? `${program}.exe` : program) : program
  // Keluarannya tidak ditampung: di Windows, server yang baru menyala ikut memegang salurannya,
  // sehingga perintah ini tidak akan pernah selesai.
  const { status, error } = spawnSync(path, args, { stdio: 'ignore' })
  if (error) throw new Error(`${path} tidak ditemukan. Isi PG_BIN dengan folder bin PostgreSQL 18.`)
  return status === 0
}

function create() {
  mkdirSync('.data', { recursive: true })
  const secret = () => randomBytes(24).toString('base64url')
  const [admin, owner, app] = [secret(), secret(), secret()]
  const passwordFile = '.data/sandi.txt'
  writeFileSync(passwordFile, admin)
  const created = postgres('initdb', [
    ...['--pgdata', folder, '--username', 'postgres', '--pwfile', passwordFile],
    ...['--auth', 'scram-sha-256', '--encoding', 'UTF8'],
    ...['--locale-provider', 'builtin', '--builtin-locale', 'C.UTF-8', '--locale', 'C'],
  ])
  rmSync(passwordFile)
  if (!created) throw new Error('initdb gagal.')
  appendFileSync(
    join(folder, 'postgresql.conf'),
    `\nport = ${PORT}\nlisten_addresses = 'localhost'\nshared_buffers = 32MB\nmax_connections = 40\n`,
  )
  const address = (user: string, password: string, name: string) => {
    const url = new URL(`postgres://localhost:${PORT}/${name}`)
    url.username = user
    url.password = password
    return url.href
  }
  const lines = (values: Record<string, string>) =>
    Object.entries(values)
      .map(([name, value]) => `${name}=${value}\n`)
      .join('')
  writeFileSync(
    ownerFile,
    lines({
      DATABASE_ADMIN_URL: address('postgres', admin, 'postgres'),
      DATABASE_OWNER_URL: address('himatif_owner', owner, 'himatif'),
    }),
  )
  appendFileSync(
    '.env.local',
    lines({
      DATABASE_URL: address('himatif_app', app, 'himatif'),
      AUTH_SECRET: randomBytes(48).toString('base64url'),
    }),
  )
  for (const file of [ownerFile, '.env.local']) process.loadEnvFile(file)
}

async function start() {
  if (!existsSync(join(folder, 'PG_VERSION'))) {
    if (process.env.DATABASE_URL) {
      throw new Error('.env.local masih memuat DATABASE_URL lama. Hapus barisnya, lalu ulangi.')
    }
    create()
  }
  if (!postgres('pg_ctl', ['status', '--pgdata', folder])) {
    const log = resolve('.data/postgres.log')
    if (!postgres('pg_ctl', ['start', '--wait', '--pgdata', folder, '--log', log])) {
      throw new Error(`Database tidak bisa dinyalakan. Penyebabnya ada di ${log}`)
    }
  }
  await setup(true)
  console.log(`Database percobaan menyala di port ${PORT}. Matikan dengan: npm run db:stop`)
}

const commands: Record<string, () => unknown> = {
  start,
  setup: () => setup(),
  stop() {
    if (!postgres('pg_ctl', ['stop', '--wait', '--mode', 'fast', '--pgdata', folder])) {
      throw new Error('Database percobaan tidak sedang menyala.')
    }
    console.log('Database percobaan sudah mati.')
  },
  async migrate() {
    const owner = setting('DATABASE_OWNER_URL')
    await withClient(owner, async (client) =>
      report(owner.pathname.slice(1), await migrate(client)),
    )
  },
}

const command = commands[process.argv[2] ?? '']
if (!command) throw new Error(`Pilih salah satu: ${Object.keys(commands).join(', ')}`)
try {
  await command()
} catch (error) {
  // Hanya pesannya yang ditampilkan, karena rincian galat pg bisa memuat alamat dan kata sandi.
  console.error(error instanceof Error ? describe(error) : error)
  process.exitCode = 1
}

function describe(error: Error): string {
  return error.cause instanceof Error ? `${error.message}: ${error.cause.message}` : error.message
}
