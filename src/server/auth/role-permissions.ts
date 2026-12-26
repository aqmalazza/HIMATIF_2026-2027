import { sql } from 'drizzle-orm'
import { roles } from '../db/schema'

/** Hak sebuah peran sebagai daftar nama, misalnya "posts.write". Dipakai di kueri yang membaca `roles`. */
export const permissionNames = sql<string[]>`ARRAY(
  SELECT p.feature || '.' || p.permission
  FROM role_permissions p WHERE p.role_id = ${roles}.id)`
