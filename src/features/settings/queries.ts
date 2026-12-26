import { and, asc, desc, gte, lte, sql } from 'drizzle-orm'
import { requireSession } from '@/server/auth/session'
import { getDepartments as getLandingDepartments } from '@/server/content'
import { db } from '@/server/db'
import { departments, periods } from '@/server/db/schema'
import { today } from '@/server/db/today'

const periodFields = {
  id: periods.id,
  name: periods.name,
  startsOn: periods.startsOn,
  endsOn: periods.endsOn,
}

/** Semua periode, dari yang terbaru. */
export async function getPeriods() {
  await requireSession('admin')
  return db.select(periodFields).from(periods).orderBy(desc(periods.startsOn))
}

export type Period = Awaited<ReturnType<typeof getPeriods>>[number]

/** Periode yang sedang berjalan. Paling banyak satu, karena tanggalnya tidak boleh bertabrakan. */
export async function getCurrentPeriod() {
  await requireSession()
  const [period] = await db
    .select(periodFields)
    .from(periods)
    .where(and(lte(periods.startsOn, today), gte(periods.endsOn, today)))
  return period ?? null
}

/** Yang masih aktif di atas. */
export async function getDepartments() {
  await requireSession('admin')
  return db
    .select({
      id: departments.id,
      name: departments.name,
      shortName: departments.shortName,
      active: departments.active,
    })
    .from(departments)
    .orderBy(desc(departments.active), asc(sql`lower(${departments.name})`))
}

export type Department = Awaited<ReturnType<typeof getDepartments>>[number]

/** Departemen yang tampil di landing page, untuk mengisi daftar yang masih kosong. */
export async function getSuggestedDepartments() {
  await requireSession('admin')
  return (await getLandingDepartments()).map(({ name, shortName }) => ({ name, shortName }))
}
