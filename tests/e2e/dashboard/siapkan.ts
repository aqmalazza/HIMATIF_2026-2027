import { isTestDatabaseReady, testDatabase } from '../../database-address'
import { resetDatabase } from '../../isi-database'

/** Mengosongkan database uji satu kali sebelum semua uji di peramban. */
export default async function prepare() {
  Object.assign(process.env, testDatabase('himatif_e2e'))
  if (!(await isTestDatabaseReady(process.env.DATABASE_OWNER_URL))) return
  await resetDatabase()
  process.env.DASHBOARD_READY = 'ya'
}
