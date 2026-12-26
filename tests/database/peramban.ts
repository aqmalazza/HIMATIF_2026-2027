/**
 * Pengganti next/headers, supaya tindakan bisa diuji tanpa menyalakan situs. Dipasang di berkas uji
 * dengan: vi.mock('next/headers', () => import('./peramban'))
 */
type Cookie = { value: string; options: { maxAge?: number; path?: string } }

export class Browser {
  readonly jar = new Map<string, Cookie>()

  constructor(
    readonly address = '203.0.113.7',
    readonly agent = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/143.0.0.0 Safari/537.36',
  ) {}
}

let active = new Browser()

/** Tindakan berikutnya dikirim dari peramban ini. */
export function open(browser = new Browser()) {
  active = browser
  return browser
}

export async function headers() {
  const pairs = [...active.jar].map(([name, { value }]) => `${name}=${encodeURIComponent(value)}`)
  return new Headers({
    cookie: pairs.join('; '),
    'user-agent': active.agent,
    'x-forwarded-for': active.address,
  })
}

export async function cookies() {
  const { jar } = active
  return {
    has: (name: string) => jar.has(name),
    get: (name: string) => jar.get(name),
    set(name: string, value: string, options: Cookie['options'] = {}) {
      if (options.maxAge === 0) jar.delete(name)
      else jar.set(name, { value, options })
    },
  }
}

/** Isian form dari pasangan nama dan nilai. */
export function form(values: Record<string, string> = {}) {
  const data = new FormData()
  for (const [name, value] of Object.entries(values)) data.set(name, value)
  return data
}
