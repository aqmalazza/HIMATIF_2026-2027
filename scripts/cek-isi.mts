// Memeriksa semua berkas di content/ sebelum build (DTA-04).
// Halaman dirender per permintaan, jadi tanpa pemeriksaan ini data salah baru ketahuan saat dibuka.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { z } from 'zod'
import { contentSchemas } from '../src/server/content/schema.ts'

z.config(z.locales.id())

const folder = process.argv[2] ?? 'content'
const problems: string[] = []

for (const [file, schema] of Object.entries(contentSchemas)) {
  try {
    const result = schema.safeParse(JSON.parse(readFileSync(join(folder, file), 'utf8')))
    for (const issue of result.error?.issues ?? []) {
      const column = issue.path.length > 0 ? z.core.toDotPath(issue.path) : '(seluruh berkas)'
      problems.push(`content/${file} → ${column}: ${issue.message}`)
    }
  } catch (error) {
    const reason = error instanceof SyntaxError ? 'bukan JSON yang benar' : 'tidak bisa dibaca'
    problems.push(`content/${file}: ${reason}`)
  }
}

if (problems.length > 0) {
  console.error(`Isi situs salah (${problems.length} masalah). Nomor item dihitung dari 0.`)
  for (const problem of problems) console.error(`- ${problem}`)
  process.exit(1)
}

console.log(`Isi situs benar: ${Object.keys(contentSchemas).length} berkas diperiksa.`)
