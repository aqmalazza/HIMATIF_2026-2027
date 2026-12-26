import { existsSync, readFileSync } from 'node:fs'
import { parseEnv } from 'node:util'
import { Client } from 'pg'

/**
 * Setelan untuk uji. Di komputer sendiri alamatnya dibaca dari berkas buatan `npm run db:start`,
 * sedangkan di GitHub dari setelan pemeriksaannya. Uji tidak pernah memakai database sehari-hari.
 */
export function testDatabase(name: 'himatif_unit' | 'himatif_e2e') {
  const files = ['.env.local', '.data/pemilik.env'].filter((file) => existsSync(file))
  const saved = Object.assign({}, ...files.map((file) => parseEnv(readFileSync(file, 'utf8'))))
  const address = (key: string) => {
    const value = process.env[key] ?? saved[key]
    return value ? new URL(`/${name}`, value).href : ''
  }
  return {
    DATABASE_URL: address('DATABASE_URL'),
    DATABASE_OWNER_URL: address('DATABASE_OWNER_URL'),
    AUTH_SECRET: 'khusus-uji-'.repeat(4),
  }
}

/** Memeriksa database uji satu kali. Di komputer sendiri boleh mati, di GitHub harus menyala. */
export async function isTestDatabaseReady(connectionString: string | undefined) {
  // Tanpa alamat, pg menyambung ke PostgreSQL bawaan komputer, yang bukan milik proyek ini.
  const ready = Boolean(connectionString) && (await isReachable(connectionString!))
  if (!ready) {
    if (process.env.CI) throw new Error('Database uji tidak bisa dihubungi.')
    console.warn('Database uji mati, jadi ujinya dilewati. Nyalakan dengan: npm run db:start')
  }
  return ready
}

async function isReachable(connectionString: string) {
  const client = new Client({ connectionString, connectionTimeoutMillis: 3_000 })
  try {
    await client.connect()
    await client.end()
    return true
  } catch {
    return false
  }
}
