import type { TestProject } from 'vitest/node'
import { isTestDatabaseReady } from '../database-address'

declare module 'vitest' {
  interface ProvidedContext {
    databaseReady: boolean
  }
}

export default async function setup(project: TestProject) {
  const { DATABASE_OWNER_URL } = project.config.env
  project.provide('databaseReady', await isTestDatabaseReady(DATABASE_OWNER_URL))
}
