import { formatNumber } from '@/components/panel/number'
import { formatDate } from '@/components/panel/time'
import { auditFields, type AuditField } from '@/server/audit/fields'
import { featureList } from '@/server/auth/permissions'

type Values = Record<string, unknown> | null

/** `from` hanya ada jika nilainya berubah dari yang lain. */
export type Change = { label: string; from?: string; to: string }

const isBlank = (value: unknown) =>
  value === undefined || value === null || value === '' || value === false

/** Isi satu catatan dalam bentuk yang bisa dibaca orang: yang berubah, atau keadaannya saat itu. */
export function describeChanges(before: Values, after: Values): Change[] {
  return Object.keys({ ...before, ...after }).flatMap((name): Change[] => {
    const label = auditFields[name as AuditField] ?? name
    const [from, to] = [before?.[name], after?.[name]]
    if (from === undefined || to === undefined) {
      const value = from ?? to
      return isBlank(value) ? [] : [{ label, to: describe(name, value) }]
    }
    if (Array.isArray(from) && Array.isArray(to)) {
      const removed = from.filter((item) => !to.includes(item))
      const added = to.filter((item) => !from.includes(item))
      return [
        ...(removed.length ? [{ label: `${label} dicabut`, to: describe(name, removed) }] : []),
        ...(added.length ? [{ label: `${label} ditambah`, to: describe(name, added) }] : []),
      ]
    }
    return [{ label, from: describe(name, from), to: describe(name, to) }]
  })
}

function describe(name: string, value: unknown): string {
  if (typeof value === 'boolean') return value ? 'Ya' : 'Tidak'
  if (typeof value === 'number') return formatNumber(value)
  if (Array.isArray(value))
    return (name === 'permissions' ? describePermissions(value) : value.join(', ')) || 'kosong'
  if (isBlank(value)) return 'kosong'
  const text = typeof value === 'string' ? value : JSON.stringify(value)
  return /^\d{4}-\d{2}-\d{2}$/.test(text) ? formatDate(text) : text
}

/** Contoh: "Berita (Lihat, Tulis), Notulensi (Lihat)". */
const describePermissions = (names: string[]) =>
  featureList
    .map(({ label, permissions }) => {
      const own = permissions.filter(({ name }) => names.includes(name))
      return own.length > 0 && `${label} (${own.map(({ label }) => label).join(', ')})`
    })
    .filter(Boolean)
    .join(', ')
