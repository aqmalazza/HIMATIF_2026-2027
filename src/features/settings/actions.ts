'use server'

import { and, eq, gte, lte, ne, or, sql } from 'drizzle-orm'
import { defineAction } from '@/server/action'
import { done, fail, unchanged } from '@/server/action/state'
import type { AuditAction } from '@/server/audit/actions'
import { changedOnly } from '@/server/audit/redact'
import { db } from '@/server/db'
import { departments, periods } from '@/server/db/schema'
import { getSuggestedDepartments, type Department, type Period } from './queries'
import {
  departmentInput,
  idInput,
  newDepartmentInput,
  newPeriodInput,
  nothing,
  periodInput,
} from './schema'

const NAME_TAKEN = 'Nama ini sudah dipakai.'
const SHORT_NAME_TAKEN = 'Singkatan ini sudah dipakai.'
const PERIOD_GONE = 'Periode ini sudah tidak ada.'
const DEPARTMENT_GONE = 'Departemen ini sudah tidak ada.'

const entry = (action: AuditAction, { id, name }: { id: string; name: string }) =>
  ({ action, entity: action.split('.')[0]!, entityId: id, entityName: name }) as const

/** Alasan sebuah periode tidak bisa disimpan, atau undefined jika bisa. */
async function periodProblem({ name, startsOn, endsOn }: Omit<Period, 'id'>, ownId?: string) {
  const others = ownId ? ne(periods.id, ownId) : undefined
  const sameName = sql`lower(${periods.name}) = lower(${name})`
  if (await db.$count(periods, and(sameName, others))) return fail(NAME_TAKEN, { name: NAME_TAKEN })
  const [clash] = await db
    .select({ name: periods.name })
    .from(periods)
    .where(and(lte(periods.startsOn, endsOn), gte(periods.endsOn, startsOn), others))
    .limit(1)
  const message = `Tanggalnya bertabrakan dengan ${clash?.name}.`
  return clash && fail(message, { startsOn: message })
}

export const addPeriod = defineAction({
  access: 'admin',
  input: newPeriodInput,
  async run(values, { audit }) {
    const problem = await periodProblem(values)
    if (problem) return problem
    const [period] = await db.insert(periods).values(values).returning({ id: periods.id })
    await audit({ ...entry('period.create', { ...values, id: period!.id }), after: values })
    return done(undefined)
  },
})

const findPeriod = async (id: string) =>
  (await db.select().from(periods).where(eq(periods.id, id)).for('update'))[0]

export const updatePeriod = defineAction({
  access: 'admin',
  input: periodInput,
  async run({ id, ...values }, { audit }) {
    const period = await findPeriod(id)
    if (!period) return fail(PERIOD_GONE)
    const problem = await periodProblem(values, id)
    if (problem) return problem
    const { before, after } = changedOnly(period, values)
    if (Object.keys(after).length === 0) return unchanged()
    await db
      .update(periods)
      .set({ ...values, updatedAt: sql`now()` })
      .where(eq(periods.id, id))
    await audit({ ...entry('period.update', { ...values, id }), before, after })
    return done(undefined)
  },
})

export const deletePeriod = defineAction({
  access: 'admin',
  input: idInput,
  async run({ id }, { audit }) {
    const period = await findPeriod(id)
    if (!period) return fail(PERIOD_GONE)
    await db.delete(periods).where(eq(periods.id, id))
    const { name, startsOn, endsOn } = period
    await audit({ ...entry('period.delete', period), before: { name, startsOn, endsOn } })
    return done(undefined)
  },
})

type DepartmentName = Pick<Department, 'name' | 'shortName'>

async function departmentProblem({ name, shortName }: DepartmentName, ownId?: string) {
  const sameName = sql<boolean>`lower(${departments.name}) = lower(${name})`
  const sameShortName = sql`lower(${departments.shortName}) = lower(${shortName})`
  const [clash] = await db
    .select({ sameName })
    .from(departments)
    .where(and(or(sameName, sameShortName), ownId ? ne(departments.id, ownId) : undefined))
    .limit(1)
  if (!clash) return
  return clash.sameName
    ? fail(NAME_TAKEN, { name: NAME_TAKEN })
    : fail(SHORT_NAME_TAKEN, { shortName: SHORT_NAME_TAKEN })
}

async function insertDepartment(values: DepartmentName) {
  const [department] = await db.insert(departments).values(values).returning({ id: departments.id })
  return { ...entry('department.create', { ...values, id: department!.id }), after: values }
}

export const addDepartment = defineAction({
  access: 'admin',
  input: newDepartmentInput,
  async run(values, { audit }) {
    const problem = await departmentProblem(values)
    if (problem) return problem
    await audit(await insertDepartment(values))
    return done(undefined)
  },
})

/** Mengisi daftar yang masih kosong dengan departemen di landing page. */
export const importDepartments = defineAction({
  access: 'admin',
  input: nothing,
  async run(_, { audit }) {
    if (await db.$count(departments)) return fail('Daftarnya sudah terisi.')
    for (const values of await getSuggestedDepartments())
      await audit(await insertDepartment(values))
    return done(undefined)
  },
})

const findDepartment = async (id: string) =>
  (await db.select().from(departments).where(eq(departments.id, id)).for('update'))[0]

export const updateDepartment = defineAction({
  access: 'admin',
  input: departmentInput,
  async run({ id, ...values }, { audit }) {
    const department = await findDepartment(id)
    if (!department) return fail(DEPARTMENT_GONE)
    const problem = await departmentProblem(values, id)
    if (problem) return problem
    const { before, after } = changedOnly(department, values)
    if (Object.keys(after).length === 0) return unchanged()
    await db
      .update(departments)
      .set({ ...values, updatedAt: sql`now()` })
      .where(eq(departments.id, id))
    await audit({ ...entry('department.update', { ...values, id }), before, after })
    return done(undefined)
  },
})

export const deleteDepartment = defineAction({
  access: 'admin',
  input: idInput,
  async run({ id }, { audit }) {
    const department = await findDepartment(id)
    if (!department) return fail(DEPARTMENT_GONE)
    await db.delete(departments).where(eq(departments.id, id))
    const { name, shortName } = department
    await audit({ ...entry('department.delete', department), before: { name, shortName } })
    return done(undefined)
  },
})
