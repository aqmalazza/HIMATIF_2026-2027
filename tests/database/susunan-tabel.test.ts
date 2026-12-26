import { is } from 'drizzle-orm'
import { getTableConfig, PgTable } from 'drizzle-orm/pg-core'
import { beforeAll, expect, it } from 'vitest'
import { migrate, readMigrations } from '@/server/db/migrate'
import * as schema from '@/server/db/schema'
import { asOwner, describeDatabase, resetDatabase } from './bantuan'

const tables = Object.values(schema).filter((value) => is(value, PgTable))

describeDatabase('susunan tabel', () => {
  beforeAll(resetDatabase)

  it('semua tabel di database ada di kode, dan sebaliknya', async () => {
    const { rows } = await asOwner((client) =>
      client.query<{ name: string }>(`SELECT relname AS name FROM pg_class
        WHERE relnamespace = 'public'::regnamespace AND relkind = 'r'`),
    )
    const names = rows.map((row) => row.name).filter((name) => name !== 'schema_migrations')
    expect(names.sort()).toEqual(tables.map((table) => getTableConfig(table).name).sort())
  })

  it.each(tables.map((table) => [getTableConfig(table).name, table] as const))(
    'kolom dan hubungan tabel %s sama persis dengan kode',
    async (name, table) => {
      const { columns, foreignKeys } = getTableConfig(table)
      const actual = await asOwner(async (client) => {
        const found = await client.query(
          `SELECT attname AS name, format_type(atttypid, atttypmod) AS type,
             attnotnull AS "notNull", atthasdef AS "hasDefault"
           FROM pg_attribute WHERE attrelid = $1::regclass AND attnum > 0 AND NOT attisdropped`,
          [name],
        )
        const linked = await client.query(
          `SELECT a.attname AS "column", confrelid::regclass::text AS target,
             CASE confdeltype WHEN 'c' THEN 'cascade' WHEN 'r' THEN 'restrict' END AS "onDelete"
           FROM pg_constraint c
           JOIN pg_attribute a ON a.attrelid = conrelid AND a.attnum = conkey[1]
           WHERE conrelid = $1::regclass AND contype = 'f'`,
          [name],
        )
        return { columns: found.rows, links: linked.rows }
      })
      const byName = (a: { name: string }, b: { name: string }) => a.name.localeCompare(b.name)
      expect(actual.columns.sort(byName)).toEqual(
        columns
          .map((column) => ({
            name: column.name,
            type: column.getSQLType(),
            notNull: column.notNull,
            hasDefault: column.hasDefault,
          }))
          .sort(byName),
      )
      expect(actual.links).toEqual(
        foreignKeys.map((key) => ({
          column: key.reference().columns[0]!.name,
          target: getTableConfig(key.reference().foreignTable).name,
          onDelete: key.onDelete,
        })),
      )
    },
  )

  it('berkas yang sudah dijalankan tidak dijalankan lagi, dan isinya tidak boleh berubah', async () => {
    const [first, ...rest] = readMigrations()
    await asOwner(async (client) => {
      expect(await migrate(client)).toEqual([])
      const changed = [{ ...first!, checksum: 'lain' }, ...rest]
      await expect(migrate(client, changed)).rejects.toThrow('Buat berkas baru')
    })
  })

  it('berkas yang gagal di tengah tidak meninggalkan perubahan setengah jadi', async () => {
    const all = readMigrations()
    const broken = {
      version: all.length + 1,
      name: 'gagal.sql',
      sql: 'CREATE TABLE setengah (id integer); SELECT tidak_ada();',
      checksum: 'gagal',
    }
    await asOwner(async (client) => {
      await expect(migrate(client, [...all, broken])).rejects.toThrow('gagal.sql')
      const { rows } = await client.query(`SELECT to_regclass('setengah') AS found`)
      expect(rows[0].found).toBeNull()
    })
  })
})
