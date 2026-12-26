import { describe, expect, it } from 'vitest'
import { periodStatus } from '@/features/settings/periods/status'

describe('PGT-02 keadaan periode', () => {
  const period = { startsOn: '2026-07-01', endsOn: '2027-06-30' }

  it.each([
    ['2026-06-30', 'Akan datang'],
    ['2026-07-01', 'Berjalan'],
    ['2027-06-30', 'Berjalan'],
    ['2027-07-01', 'Selesai'],
  ])('pada %s keadaannya %s', (today, label) => {
    expect(periodStatus(period, today).label).toBe(label)
  })
})
