import { afterEach, expect, it, vi } from 'vitest'
import { GET } from '@/app/api/health/route'

afterEach(() => vi.unstubAllEnvs())

it('melaporkan situs tidak sehat jika APP_URL ditulis tanpa https://', () => {
  vi.stubEnv('APP_URL', 'himpunan.kampus.ac.id')
  expect(() => GET()).toThrow('Invalid URL')
})
