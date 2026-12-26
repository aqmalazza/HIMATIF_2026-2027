import { eq, sql } from 'drizzle-orm'
import { beforeAll, beforeEach, expect, it } from 'vitest'
import { exportAuditLog } from '@/features/audit/actions'
import { countAuditLog, getAuditLog, getHistory, getPeople } from '@/features/audit/queries'
import { auditFilters, auditPage } from '@/features/audit/schema'
import { idle } from '@/server/action/state'
import { writeAudit } from '@/server/audit'
import type { AuditAction } from '@/server/audit/actions'
import { db } from '@/server/db'
import { auditLog } from '@/server/db/schema'
import {
  addAccount,
  asOwner,
  describeDatabase,
  enter,
  enterAsAdmin,
  resetDatabase,
} from './bantuan'
import { form, open } from './peramban'

const origin = { ip: '203.0.113.7', device: 'Chrome di Windows' }

describeDatabase('AUD-05 halaman jejak audit', () => {
  let admin: Awaited<ReturnType<typeof enterAsAdmin>>

  beforeAll(async () => {
    await resetDatabase()
    admin = await enterAsAdmin()
  })

  beforeEach(() => {
    open(admin.browser)
  })

  const record = (action: AuditAction, entityName: string, entityId?: string) =>
    writeAudit({ id: admin.id, name: admin.name, role: 'Admin' }, origin, {
      action,
      entity: action.split('.')[0]!,
      entityId,
      entityName,
    })
  const find = async (filters: Record<string, string>) =>
    (await getAuditLog(auditFilters.parse(filters))).entries.map(({ entityName }) => entityName)

  it('menyaring menurut orang, kegiatan, dan data', async () => {
    const other = await addAccount('lain@contoh.test', [])
    await record('role.create', 'Notulis', other.roleId)
    await record('role.update', 'Notulis', other.roleId)
    await enter('tidak-terdaftar@contoh.test')
    open(admin.browser)

    expect(await find({ kegiatan: 'role' })).toEqual(['Notulis', 'Notulis'])
    expect(await find({ kegiatan: 'role.update' })).toEqual(['Notulis'])
    expect(await find({ kegiatan: 'rol' })).toEqual([])
    expect(await find({ kegiatan: 'role', orang: other.id })).toEqual([])
    expect(await find({ orang: 'tanpa-akun' })).toEqual(['t•••@contoh.test'])
    expect(await find({ data: other.roleId })).toHaveLength(2)
    expect(await getHistory('role', other.roleId)).toHaveLength(2)
    expect(await getHistory('account', other.roleId)).toEqual([])
    // Nilai yang tidak dikenal dianggap tidak ada, bukan menjadi galat.
    expect(auditPage.parse({ orang: 'x', kegiatan: "'; --", dari: '2026', sebelum: '1' })).toEqual(
      {},
    )
    expect((await getPeople()).map(({ id }) => id)).toContain(other.id)
  })

  it('tanggalnya dihitung menurut hari di Indonesia barat', async () => {
    await asOwner((client) =>
      client.query(`INSERT INTO audit_log (at, actor_name, actor_role, action, entity, entity_name)
        VALUES ('2026-03-09T16:59:59Z', 'a', 'a', 'role.create', 'role', 'sebelum'),
               ('2026-03-09T17:00:00Z', 'a', 'a', 'role.create', 'role', 'awal'),
               ('2026-03-10T16:59:59Z', 'a', 'a', 'role.create', 'role', 'akhir'),
               ('2026-03-10T17:00:00Z', 'a', 'a', 'role.create', 'role', 'sesudah')`),
    )
    const names = await find({ dari: '2026-03-10', sampai: '2026-03-10' })
    expect(names.toSorted()).toEqual(['akhir', 'awal'])
    expect(await find({ sampai: '2026-03-09' })).toEqual(['sebelum'])
  })

  it('halaman berikutnya melanjutkan tanpa mengulang, walaupun ada catatan baru', async () => {
    for (let number = 1; number <= 5; number++) await record('account.update', `Nomor ${number}`)
    const filters = auditFilters.parse({ kegiatan: 'account.update' })
    const first = await getAuditLog(filters, { limit: 3 })
    expect(first.entries.map(({ entityName }) => entityName)).toEqual([
      'Nomor 5',
      'Nomor 4',
      'Nomor 3',
    ])
    expect(first.more).toBe(true)
    await record('account.update', 'Nomor 6')
    const next = await getAuditLog(filters, { limit: 3, before: first.entries.at(-1)!.id })
    expect(next.entries.map(({ entityName }) => entityName)).toEqual(['Nomor 2', 'Nomor 1'])
    expect(next.more).toBe(false)
    expect(await countAuditLog(filters)).toBe(6)
  })

  it('AUD-01 ekspornya mengikuti saringan, dan ikut tercatat', async () => {
    await record('role.delete', '=HYPERLINK("x")')
    const state = await exportAuditLog(idle, form({ kegiatan: 'role.delete', orang: '' }))
    if (state.status !== 'ok') throw new Error(JSON.stringify(state))
    expect(state.data.name).toMatch(/^jejak-audit-\d{4}-\d{2}-\d{2}\.csv$/)
    const [head, row, ...rest] = state.data.text.split('\r\n')
    expect(head).toContain('"Waktu (WIB)";"Orang"')
    expect(row).toContain(`"Menghapus peran";"'=HYPERLINK(""x"")"`)
    expect(rest).toEqual([''])
    const [entry] = await db.select().from(auditLog).where(eq(auditLog.action, 'audit.export'))
    expect(entry).toMatchObject({ actorId: admin.id, entityName: '1 catatan' })
  })

  it('hanya peran dengan hak Jejak audit yang bisa membacanya', async () => {
    await addAccount('pembaca@contoh.test', ['audit.view'])
    await enter('pembaca@contoh.test')
    expect(await countAuditLog({})).toBeGreaterThan(0)
    await enter('lain@contoh.test')
    const reads = [
      getAuditLog({}),
      countAuditLog({}),
      getPeople(),
      getHistory('role', admin.roleId),
    ]
    for (const read of reads) await expect(read).rejects.toThrow('NEXT_HTTP_ERROR_FALLBACK;404')
  })

  it('AUD-08 catatan yang lebih tua dari dua tahun hilang saat ada yang masuk', async () => {
    await asOwner((client) =>
      client.query(`INSERT INTO audit_log (at, actor_name, actor_role, action, entity, entity_name)
        VALUES (now() - interval '2 years 1 day', 'a', 'a', 'role.create', 'role', 'terlalu lama'),
               (now() - interval '1 year 360 days', 'a', 'a', 'role.create', 'role', 'masih disimpan')`),
    )
    const left = async (name: string) => db.$count(auditLog, eq(auditLog.entityName, name))
    expect(await left('terlalu lama')).toBe(1)
    await enter('pembaca@contoh.test')
    expect(await left('terlalu lama')).toBe(0)
    expect(await left('masih disimpan')).toBe(1)
    await expect(db.execute(sql`DELETE FROM audit_log`)).rejects.toMatchObject({
      cause: { message: 'permission denied for table audit_log' },
    })
  })
})
