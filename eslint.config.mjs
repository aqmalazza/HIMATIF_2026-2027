import { readdirSync } from 'node:fs'
import { defineConfig, globalIgnores } from 'eslint/config'
import nextVitals from 'eslint-config-next/core-web-vitals'
import nextTs from 'eslint-config-next/typescript'

const contentOnly = {
  group: ['**/content/*.json'],
  message: 'Ambil data lewat @/server/content.',
}
const noDatabase = {
  group: ['@/server/db', '@/server/db/**'],
  message: 'Tampilan mengambil data lewat queries.ts di folder fiturnya (STR-02).',
}
const noUpward = { group: ['@/features/*', '@/app/*'], message: 'Arah impornya terbalik.' }

// Aturan ini tidak bisa digabung antarblok, jadi setiap blok menulis semua yang berlaku di sana.
const restrict = (...patterns) => ({
  'no-restricted-imports': ['error', { patterns: [contentOnly, ...patterns] }],
})

/** STR-01: setiap fitur berdiri sendiri. Yang memakai dua fitur digabung di src/app. */
const features = readdirSync('src/features')
const alone = features.flatMap((feature) => {
  const others = features.filter((name) => name !== feature).join('|')
  const noOthers = {
    // Landing page punya bagian yang namanya sama dengan fitur, misalnya ../events.
    regex: `^(@/features/${feature === 'landing' ? '' : '|(\\.\\./)+'})(${others})(/|$)`,
    message: 'Fitur tidak mengimpor fitur lain. Gabungkan di src/app (STR-01).',
  }
  return [
    { files: [`src/features/${feature}/**/*.ts`], rules: restrict(noOthers) },
    { files: [`src/features/${feature}/**/*.tsx`], rules: restrict(noOthers, noDatabase) },
  ]
})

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
    rules: restrict(),
  },
  { files: ['src/app/**/*.tsx'], rules: restrict(noDatabase) },
  // Komponen bersama tidak boleh bergantung pada halaman yang memakainya.
  { files: ['src/components/**/*.{ts,tsx}'], rules: restrict(noDatabase, noUpward) },
  ...alone,
  globalIgnores([
    '.next/**',
    'next-env.d.ts',
    'bahan/**',
    '.data/**',
    'playwright-report/**',
    'test-results/**',
  ]),
])
