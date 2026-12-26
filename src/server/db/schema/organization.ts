import { boolean, date, pgTable, text } from 'drizzle-orm/pg-core'
import { created, id } from './columns.ts'

export const periods = pgTable('periods', {
  id: id(),
  name: text('name').notNull(),
  startsOn: date('starts_on').notNull(),
  endsOn: date('ends_on').notNull(),
  ...created(),
})

export const departments = pgTable('departments', {
  id: id(),
  name: text('name').notNull(),
  shortName: text('short_name').notNull(),
  active: boolean('active').notNull().default(true),
  ...created(),
})
