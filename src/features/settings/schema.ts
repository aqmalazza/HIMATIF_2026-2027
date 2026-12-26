import { z } from 'zod'
import { requiredDate, requiredText, ticked } from '@/server/action/fields'

const period = z.object({
  name: requiredText('Isi nama periode.', 60),
  startsOn: requiredDate('Isi tanggal mulai.'),
  endsOn: requiredDate('Isi tanggal selesai.'),
})
type Period = z.output<typeof period>
const inOrder = ({ startsOn, endsOn }: Period) => endsOn > startsOn
const wrongOrder = { path: ['endsOn'], error: 'Harus setelah tanggal mulai.' }

export const newPeriodInput = period.refine(inOrder, wrongOrder)
export const periodInput = period.extend({ id: z.uuid() }).refine(inOrder, wrongOrder)

export const newDepartmentInput = z.object({
  name: requiredText('Isi nama departemen.', 120),
  shortName: requiredText('Isi singkatannya.', 20),
})
export const departmentInput = newDepartmentInput.extend({ id: z.uuid(), active: ticked })

export const idInput = z.object({ id: z.uuid() })
export const nothing = z.object({})
