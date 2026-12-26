import { and, asc, desc, eq, gte, isNull, like, lt, sql } from 'drizzle-orm'
import { requireSession } from '@/server/auth/session'
import { db } from '@/server/db'
import { auditLog, users } from '@/server/db/schema'
import { NO_ACCOUNT, type AuditFilters } from './schema'

/** Awal sebuah hari di Indonesia barat. */
const startOf = (date: string, daysLater = 0) =>
  new Date(Date.parse(`${date}T00:00:00+07:00`) + daysLater * 86_400_000)

const matching = ({ orang, kegiatan, dari, sampai, data }: AuditFilters) =>
  and(
    orang === NO_ACCOUNT ? isNull(auditLog.actorId) : undefined,
    orang && orang !== NO_ACCOUNT ? eq(auditLog.actorId, orang) : undefined,
    kegiatan?.includes('.') ? eq(auditLog.action, kegiatan) : undefined,
    kegiatan && !kegiatan.includes('.') ? like(auditLog.action, `${kegiatan}.%`) : undefined,
    dari ? gte(auditLog.at, startOf(dari)) : undefined,
    sampai ? lt(auditLog.at, startOf(sampai, 1)) : undefined,
    data ? eq(auditLog.entityId, data) : undefined,
  )

type Page = { limit?: number; before?: string }

/**
 * Catatan yang cocok, dari yang terbaru. Nomornya berurutan menurut waktu, jadi halaman berikutnya
 * cukup dimulai dari nomor terakhir yang sudah tampil, dan tidak bergeser saat ada catatan baru.
 */
export async function getAuditLog(filters: AuditFilters, { limit = 50, before }: Page = {}) {
  await requireSession('audit.view')
  const rows = await db
    .select()
    .from(auditLog)
    .where(and(matching(filters), before ? lt(auditLog.id, before) : undefined))
    .orderBy(desc(auditLog.id))
    .limit(limit + 1)
  return { entries: rows.slice(0, limit), more: rows.length > limit }
}

export type AuditRow = Awaited<ReturnType<typeof getAuditLog>>['entries'][number]

export async function countAuditLog(filters: AuditFilters) {
  await requireSession('audit.view')
  return db.$count(auditLog, matching(filters))
}

/** Pilihan untuk saringan "Orang", termasuk akun yang sudah nonaktif. */
export async function getPeople() {
  await requireSession('audit.view')
  return db
    .select({ id: users.id, name: users.name })
    .from(users)
    .orderBy(asc(sql`lower(${users.name})`))
}

/** Beberapa catatan terakhir tentang satu data (AUD-06). */
export async function getHistory(entity: string, id: string) {
  await requireSession('audit.view')
  return db
    .select()
    .from(auditLog)
    .where(and(eq(auditLog.entity, entity), eq(auditLog.entityId, id)))
    .orderBy(desc(auditLog.at))
    .limit(5)
}
