import { describe, inject } from 'vitest'

export * from '../isi-database'

/** Kumpulan uji yang butuh PostgreSQL sungguhan (UJI-02). */
export const describeDatabase = describe.skipIf(!inject('databaseReady'))
