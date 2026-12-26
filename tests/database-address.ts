import { existsSync, readFileSync } from 'node:fs'
import { parseEnv } from 'node:util'

/**
 * Alamat database uji. Di komputer sendiri dibaca dari berkas buatan `npm run db:start`, sedangkan
 * di GitHub dari setelan pemeriksaannya. Uji tidak pernah memakai database sehari-hari.
 */
export function testDatabase(name: 'himatif_unit' | 'himatif_e2e') {
  const files = ['.env.local', '.data/pemilik.env'].filter((file) => existsSync(file))
  const saved = Object.assign({}, ...files.map((file) => parseEnv(readFileSync(file, 'utf8'))))
  const address = (key: string) => {
    const value = process.env[key] ?? saved[key]
    return value ? new URL(`/${name}`, value).href : ''
  }
  return {
    DATABASE_URL: address('DATABASE_URL'),
    DATABASE_OWNER_URL: address('DATABASE_OWNER_URL'),
  }
}
