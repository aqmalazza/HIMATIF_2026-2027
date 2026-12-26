import { vi } from 'vitest'

// Bagian Next.js yang hanya ada saat situsnya menyala.
vi.mock('next/headers', () => import('./peramban'))
vi.mock('next/cache', () => ({ refresh: vi.fn() }))
