import { eq, sql } from 'drizzle-orm'
import { beforeAll, expect, it } from 'vitest'
import { writeAudit } from '@/server/audit'
import { db, inTransaction } from '@/server/db'
import { auditLog, roles } from '@/server/db/schema'
import { asOwner, describeDatabase, resetDatabase } from './bantuan'

const actor = { id: null, name: '[CONTOH] Ketua', role: 'Admin' }
const origin = { ip: '203.0.113.7', device: 'Chrome di Windows' }
const entry = { action: 'account.sign-in', entity: 'users', entityName: '[CONTOH] Ketua' } as const

describeDatabase('jejak audit', () => {
  beforeAll(resetDatabase)

  it('mencatat pelaku, waktu, alamat, dan perubahannya tanpa rahasia', async () => {
    const secrets = { password: 'rahasia', secret: 'rahasia' }
    await writeAudit(actor, origin, {
      ...entry,
      before: { email: 'lama@contoh.test', name: 'Lama' },
      after: { email: 'baru@contoh.test', name: 'Baru', ...secrets },
    })
    const [row] = await db.select().from(auditLog)
    expect(row).toMatchObject({
      actorName: '[CONTOH] Ketua',
      actorRole: 'Admin',
      action: 'account.sign-in',
      ip: '203.0.113.7',
      device: 'Chrome di Windows',
      before: { email: 'l•••@contoh.test', name: 'Lama' },
      after: { email: 'b•••@contoh.test', name: 'Baru' },
    })
    expect(Date.now() - row!.at.getTime()).toBeLessThan(10_000)
  })

  it('AUD-04 situs ditolak database saat mengubah, menghapus, atau mengosongkan', async () => {
    const refused = { cause: { message: 'permission denied for table audit_log' } }
    await expect(db.update(auditLog).set({ actorName: 'x' })).rejects.toMatchObject(refused)
    await expect(db.delete(auditLog)).rejects.toMatchObject(refused)
    await expect(db.execute(sql`TRUNCATE audit_log`)).rejects.toMatchObject(refused)
  })

  it('AUD-08 pemilik tabel pun hanya bisa menghapus catatan yang lebih tua dari dua tahun', async () => {
    await asOwner(async (client) => {
      await client.query(`INSERT INTO audit_log (at, actor_name, actor_role, action, entity, entity_name)
        VALUES (now() - interval '3 years', 'lama', 'Admin', 'account.sign-in', 'users', 'lama')`)
      await expect(client.query('DELETE FROM audit_log')).rejects.toThrow('tidak bisa diubah')
      const old = await client.query(`DELETE FROM audit_log WHERE at < now() - interval '2 years'`)
      expect(old.rowCount).toBe(1)
      await expect(client.query('TRUNCATE audit_log')).rejects.toThrow('tidak bisa diubah')
    })
  })

  it('AUD-03 catatan ikut batal jika perubahannya batal', async () => {
    const before = await db.$count(auditLog)
    await expect(
      inTransaction(async () => {
        await writeAudit(actor, origin, entry)
        expect(await db.$count(auditLog)).toBe(before + 1)
        throw new Error('batal')
      }),
    ).rejects.toThrow('batal')
    expect(await db.$count(auditLog)).toBe(before)
  })

  it('PRN-01 peran Admin tidak bisa diubah atau dihapus', async () => {
    const [admin] = await db.select().from(roles).where(eq(roles.isAdmin, true))
    expect(admin?.name).toBe('Admin')
    await asOwner(async (client) => {
      for (const command of ['UPDATE roles SET is_admin = false', 'DELETE FROM roles']) {
        await expect(client.query(command)).rejects.toThrow('Peran Admin tidak bisa')
      }
    })
  })
})
