import { sql } from 'drizzle-orm'
import { timestamp, uuid } from 'drizzle-orm/pg-core'

/** Nomor urut waktu dari PostgreSQL 18, jadi baris terbaru selalu bernomor paling besar. */
export const id = () =>
  uuid('id')
    .primaryKey()
    .default(sql`uuidv7()`)

/** Waktu lengkap dengan zonanya (DAT-05). */
export const moment = (name: string) => timestamp(name, { withTimezone: true })

export const created = () => ({
  createdAt: moment('created_at').notNull().defaultNow(),
  updatedAt: moment('updated_at').notNull().defaultNow(),
})
