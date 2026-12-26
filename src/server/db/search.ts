import { and, ilike, or, type Column } from 'drizzle-orm'

/** Setiap kata yang dicari harus ada di salah satu kolomnya. Besar kecil hurufnya diabaikan. */
export const matches = (text: string, ...columns: Column[]) =>
  and(
    ...text
      .split(/\s+/)
      .filter(Boolean)
      // Tanda % dan _ punya arti khusus di pencarian PostgreSQL.
      .map((word) => `%${word.replaceAll(/[\\%_]/g, (sign) => `\\${sign}`)}%`)
      .map((pattern) => or(...columns.map((column) => ilike(column, pattern)))),
  )
