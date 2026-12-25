import { defineConfig, globalIgnores } from 'eslint/config'
import nextVitals from 'eslint-config-next/core-web-vitals'
import nextTs from 'eslint-config-next/typescript'

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      // SEC-03: tidak ada HTML mentah atau kode dari teks.
      'react/no-danger': 'error',
      'no-eval': 'error',
      'no-implied-eval': 'error',
      'no-new-func': 'error',
    },
  },
  {
    // ARC-01: komponen hanya mengambil data lewat @/server/content.
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['src/server/content/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            { group: ['**/content/*.json'], message: 'Ambil data lewat @/server/content.' },
          ],
        },
      ],
    },
  },
  globalIgnores([
    '.next/**',
    'next-env.d.ts',
    'bahan/**',
    'playwright-report/**',
    'test-results/**',
  ]),
])
