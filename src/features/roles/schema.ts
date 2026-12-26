import { z } from 'zod'
import { optionalText, requiredText } from '@/server/action/fields'
import { allPermissions, withView } from '@/server/auth/permissions'

const role = z.object({
  name: requiredText('Isi nama peran.', 60),
  description: optionalText(160),
  permissions: z.array(z.string()).transform(withView),
})

/** Setiap kotak centang dikirim dengan nama haknya, misalnya "posts.write". Yang tidak dikenal dibuang. */
const collectTicks = (values: unknown) => {
  const fields = values as Record<string, unknown>
  return { ...fields, permissions: allPermissions.filter((name) => name in fields) }
}

export const newRoleInput = z.preprocess(collectTicks, role)
export const roleInput = z.preprocess(collectTicks, role.extend({ id: z.uuid() }))
export const roleIdInput = z.object({ id: z.uuid() })
