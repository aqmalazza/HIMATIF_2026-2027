import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'
import { testDatabase } from './tests/database-address.ts'

export default defineConfig({
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  test: {
    projects: [
      { extends: true, test: { name: 'unit', include: ['tests/unit/**/*.test.{ts,tsx}'] } },
      {
        extends: true,
        test: {
          name: 'database',
          include: ['tests/database/**/*.test.ts'],
          globalSetup: 'tests/database/setup.ts',
          setupFiles: 'tests/database/tiruan.ts',
          env: testDatabase('himatif_unit'),
          // Semua berkas memakai database yang sama, jadi dijalankan bergantian.
          fileParallelism: false,
        },
      },
    ],
  },
})
