import { desc, eq } from 'drizzle-orm'
import { beforeAll, beforeEach, expect, it, vi } from 'vitest'
import { isoDate } from '@/components/panel/time'
import {
  addDepartment,
  addPeriod,
  deleteDepartment,
  deletePeriod,
  importDepartments,
  updateDepartment,
  updatePeriod,
} from '@/features/settings/actions'
import { getCurrentPeriod, getDepartments, getPeriods } from '@/features/settings/queries'
import { idle } from '@/server/action/state'
import { db } from '@/server/db'
import { auditLog, departments, periods } from '@/server/db/schema'
import { describeDatabase, enterAsAdmin, resetDatabase } from './bantuan'
import { form, open } from './peramban'

const lastEntry = async () =>
  (await db.select().from(auditLog).orderBy(desc(auditLog.id)).limit(1))[0]

describeDatabase('PGT-02 pengaturan', () => {
  let admin: Awaited<ReturnType<typeof enterAsAdmin>>

  beforeAll(async () => {
    await resetDatabase()
    admin = await enterAsAdmin()
  })

  beforeEach(async () => {
    open(admin.browser)
    await db.delete(periods)
    await db.delete(departments)
  })

  const add = (name: string, startsOn: string, endsOn: string) =>
    addPeriod(idle, form({ name, startsOn, endsOn }))

  it('menambah, mengubah, lalu menghapus periode, dan semuanya tercatat', async () => {
    expect(await add('2026–2027', '2026-07-01', '2027-06-30')).toMatchObject({ status: 'ok' })
    const [period] = await getPeriods()
    const values = { id: period!.id, startsOn: '2026-07-01', endsOn: '2027-07-31' }
    // Memperpanjang periodenya sendiri tidak dianggap bertabrakan dengan dirinya.
    expect(await updatePeriod(idle, form({ ...values, name: '2026–2027' }))).toMatchObject({
      status: 'ok',
    })
    expect(await lastEntry()).toMatchObject({
      action: 'period.update',
      entityName: '2026–2027',
      before: { endsOn: '2027-06-30' },
      after: { endsOn: '2027-07-31' },
    })
    expect(await updatePeriod(idle, form({ ...values, name: '2026–2027' }))).toMatchObject({
      unchanged: true,
    })
    expect(await deletePeriod(idle, form({ id: period!.id }))).toMatchObject({ status: 'ok' })
    expect(await lastEntry()).toMatchObject({ action: 'period.delete', entityId: period!.id })
    expect(await getPeriods()).toEqual([])
    expect(await deletePeriod(idle, form({ id: period!.id }))).toMatchObject({ status: 'error' })
  })

  it('satu hari hanya milik satu periode', async () => {
    await add('2026–2027', '2026-07-01', '2027-06-30')
    expect(await add('Lain', '2027-06-30', '2028-06-30')).toMatchObject({
      fields: { startsOn: 'Tanggalnya bertabrakan dengan 2026–2027.' },
    })
    expect(await add('Lain', '2027-07-01', '2028-06-30')).toMatchObject({ status: 'ok' })
    expect(await add('lain', '2030-07-01', '2031-06-30')).toMatchObject({
      fields: { name: 'Nama ini sudah dipakai.' },
    })
    expect(await add('Terbalik', '2031-07-01', '2030-06-30')).toMatchObject({
      fields: { endsOn: 'Harus setelah tanggal mulai.' },
    })
    // Dua orang menyimpan bersamaan tetap tertahan, karena larangannya juga ada di database.
    const quiet = vi.spyOn(console, 'error').mockImplementation(() => {})
    const results = await Promise.all([
      add('Satu', '2040-07-01', '2041-06-30'),
      add('Dua', '2041-01-01', '2042-06-30'),
    ])
    expect(results.filter(({ status }) => status === 'ok')).toHaveLength(1)
    quiet.mockRestore()
  })

  it('periode yang sedang berjalan ditentukan tanggal hari ini', async () => {
    expect(await getCurrentPeriod()).toBeNull()
    const day = (offset: number) => isoDate(new Date(Date.now() + offset * 86_400_000))
    await add('Lalu', day(-400), day(-1))
    expect(await getCurrentPeriod()).toBeNull()
    await add('Sekarang', day(0), day(300))
    expect(await getCurrentPeriod()).toMatchObject({ name: 'Sekarang' })
  })

  it('daftar yang kosong bisa diisi dari landing page, sekali saja', async () => {
    const before = await db.$count(auditLog)
    expect(await importDepartments(idle, form())).toMatchObject({ status: 'ok' })
    const names = (await getDepartments()).map(({ shortName }) => shortName)
    expect(names.sort()).toEqual(['MEDKOMINFO', 'PELITBANG', 'PSDM'])
    expect(await db.$count(auditLog)).toBe(before + names.length)
    expect(await importDepartments(idle, form())).toMatchObject({
      message: 'Daftarnya sudah terisi.',
    })
  })

  it('nama dan singkatan departemen tidak boleh kembar', async () => {
    const values = { name: '[CONTOH] Kewirausahaan', shortName: 'KWU' }
    expect(await addDepartment(idle, form(values))).toMatchObject({ status: 'ok' })
    expect(await addDepartment(idle, form({ ...values, shortName: 'X' }))).toMatchObject({
      fields: { name: 'Nama ini sudah dipakai.' },
    })
    expect(
      await addDepartment(idle, form({ ...values, name: 'X', shortName: 'kwu' })),
    ).toMatchObject({ fields: { shortName: 'Singkatan ini sudah dipakai.' } })
  })

  it('menonaktifkan, lalu menghapus departemen', async () => {
    const values = { name: '[CONTOH] Kewirausahaan', shortName: 'KWU' }
    await addDepartment(idle, form(values))
    const [department] = await getDepartments()
    const id = department!.id
    // Kotak centang yang kosong tidak ikut dikirim peramban.
    expect(await updateDepartment(idle, form({ ...values, id }))).toMatchObject({ status: 'ok' })
    expect(await getDepartments()).toMatchObject([{ active: false }])
    expect(await lastEntry()).toMatchObject({ before: { active: true }, after: { active: false } })
    expect(await deleteDepartment(idle, form({ id }))).toMatchObject({ status: 'ok' })
    expect(await db.$count(departments, eq(departments.id, id))).toBe(0)
  })
})
