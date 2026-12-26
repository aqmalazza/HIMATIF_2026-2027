import { createHash } from 'node:crypto'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { ClientBase } from 'pg'

export const MIGRATIONS = 'src/server/db/migrations'

type Migration = { version: number; name: string; sql: string; checksum: string }

/** Berkas SQL bernomor mulai dari 0001, tanpa nomor yang terlewat atau kembar (DAT-02). */
export function readMigrations(folder = MIGRATIONS): Migration[] {
  return readdirSync(folder)
    .filter((name) => name.endsWith('.sql'))
    .sort()
    .map((name, index) => {
      const version = index + 1
      const number = String(version).padStart(4, '0')
      if (!new RegExp(`^${number}_[a-z0-9_]+\\.sql$`).test(name)) {
        throw new Error(`${name}: namanya harus diawali ${number}_`)
      }
      const sql = readFileSync(join(folder, name), 'utf8').replaceAll('\r\n', '\n')
      return { version, name, sql, checksum: createHash('sha256').update(sql).digest('hex') }
    })
}

/**
 * Menjalankan berkas yang belum pernah dijalankan, lalu mengembalikan namanya. Setiap berkas
 * berhasil seluruhnya atau tidak sama sekali. `client` harus masuk sebagai pemilik tabel.
 */
export async function migrate(client: ClientBase, migrations = readMigrations()) {
  // Dua rilis yang berjalan bersamaan tidak boleh mengubah tabel sekaligus.
  await client.query(`SELECT pg_advisory_lock(hashtext('himatif:migrasi'))`)
  try {
    await client.query(`CREATE TABLE IF NOT EXISTS schema_migrations (
      version integer PRIMARY KEY,
      name text NOT NULL,
      checksum text NOT NULL,
      applied_at timestamptz NOT NULL DEFAULT now()
    )`)
    const { rows } = await client.query<{ version: number; checksum: string }>(
      'SELECT version, checksum FROM schema_migrations',
    )
    const applied = new Map(rows.map((row) => [row.version, row.checksum]))
    const added: string[] = []
    for (const { version, name, sql, checksum } of migrations) {
      if (applied.get(version) === checksum) continue
      if (applied.has(version)) {
        throw new Error(`${name} sudah pernah dijalankan, lalu isinya berubah. Buat berkas baru.`)
      }
      await client.query('BEGIN')
      try {
        await client.query(sql)
        await client.query(
          'INSERT INTO schema_migrations (version, name, checksum) VALUES ($1, $2, $3)',
          [version, name, checksum],
        )
        await client.query('COMMIT')
      } catch (error) {
        await client.query('ROLLBACK')
        throw new Error(`${name} gagal dijalankan`, { cause: error })
      }
      added.push(name)
    }
    return added
  } finally {
    await client.query(`SELECT pg_advisory_unlock(hashtext('himatif:migrasi'))`)
  }
}
