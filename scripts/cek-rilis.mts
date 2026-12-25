// Mendaftar data contoh dan kolom kosong di content/ sebelum rilis (BHN-03, PRD bagian 9).
// Berakhir dengan kode 1 selama masih ada data contoh.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { contentSchemas } from '../src/server/content/schema.ts'

const folder = process.argv[2] ?? 'content'
const sample = /\[CONTOH\]|\/\/example\.com|\/contoh-/

type Column = [name: string, value: unknown]

const columnsOf = (value: object, parent = ''): Column[] =>
  Object.entries(value).flatMap(([key, child]): Column[] =>
    child !== null && typeof child === 'object'
      ? columnsOf(child, `${parent}${key}.`)
      : [[parent + key, child]],
  )

const samples: string[] = []
const empty: string[] = []

for (const file of Object.keys(contentSchemas)) {
  const content = JSON.parse(readFileSync(join(folder, file), 'utf8'))
  for (const item of Array.isArray(content) ? content : [content]) {
    const place = item === content ? file : `${file}, "${item.title ?? item.name}"`
    const list = (target: string[], matches: (value: unknown) => boolean) => {
      const names = columnsOf(item).flatMap(([name, value]) => (matches(value) ? [name] : []))
      if (names.length > 0) target.push(`- ${place}: ${names.join(', ')}`)
    }
    list(samples, (value) => sample.test(String(value)))
    list(empty, (value) => value === null)
  }
}

if (empty.length > 0) console.log(`Kolom yang belum diisi (boleh kosong):\n${empty.join('\n')}\n`)
if (samples.length > 0) {
  console.error(`Masih data contoh, harus diganti sebelum rilis:\n${samples.join('\n')}`)
  process.exit(1)
}
console.log('Tidak ada data contoh. Isi situs siap dirilis.')
