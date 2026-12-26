import { db } from '../db/index.ts'
import { auditLog } from '../db/schema/index.ts'
import type { Origin } from '../request/origin'
import type { AuditAction } from './actions'
import type { AuditValues } from './fields'
import { redact } from './redact.ts'

export type Actor = { id: string | null; name: string; role: string }

export type AuditEntry = {
  action: AuditAction
  entity: string
  entityId?: string
  /** Nama datanya saat itu, misalnya judul berita, supaya tetap terbaca setelah datanya dihapus. */
  entityName: string
  before?: AuditValues
  after?: AuditValues
}

/** Menulis satu baris jejak audit. Dipanggil di transaksi yang sama dengan perubahannya (AUD-03). */
export async function writeAudit(actor: Actor, origin: Origin, entry: AuditEntry) {
  await db.insert(auditLog).values({
    actorId: actor.id,
    actorName: actor.name,
    actorRole: actor.role,
    action: entry.action,
    entity: entry.entity,
    entityId: entry.entityId,
    entityName: entry.entityName,
    before: entry.before && redact(entry.before),
    after: entry.after && redact(entry.after),
    ip: origin.ip,
    device: origin.device,
  })
}
