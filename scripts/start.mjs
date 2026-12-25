// Menjalankan hasil build standalone, sama seperti yang nanti dijalankan di server.
// Next.js tidak menyalin public/ dan .next/static ke folder standalone, jadi disalin di sini.
import { cpSync } from 'node:fs'

cpSync('public', '.next/standalone/public', { recursive: true })
cpSync('.next/static', '.next/standalone/.next/static', { recursive: true })

// Selalu ditimpa: di Linux, HOSTNAME bisa sudah berisi nama mesin.
process.env.HOSTNAME = '127.0.0.1'
process.env.PORT ??= '3000'

await import('../.next/standalone/server.js')
