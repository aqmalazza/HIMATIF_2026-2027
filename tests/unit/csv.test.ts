import { expect, it } from 'vitest'
import { toCsv } from '@/server/csv'

const columns = { Nama: ({ name }: { name: string | null }) => name, Kota: () => 'Bandung' }

it('memakai titik koma, petik, dan penanda UTF-8 supaya langsung terbuka di Excel', () => {
  expect(toCsv([{ name: 'Rani "Putri"; satu' }, { name: null }], columns)).toBe(
    '\uFEFF"Nama";"Kota"\r\n"Rani ""Putri""; satu";"Bandung"\r\n"";"Bandung"\r\n',
  )
})

it.each(['=1+1', '+62812', '-2+3', '@SUM(A1)', '\t=1', '\r=1', '＝1+1'])(
  'AMN-15 %j dibaca sebagai teks, bukan rumus',
  (name) => {
    expect(toCsv([{ name }], columns)).toContain(`"'${name}"`)
  },
)
