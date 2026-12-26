const HOME = '/dashboard'

/** Halaman tujuan setelah masuk. Hanya halaman dashboard yang diterima, tidak pernah situs lain. */
export function returnPath(value: string | null | undefined) {
  if (!value || !URL.canParse(value, 'http://dashboard.invalid')) return HOME
  const { origin, pathname, search } = new URL(value, 'http://dashboard.invalid')
  const inside = pathname === HOME || pathname.startsWith(`${HOME}/`)
  return origin === 'http://dashboard.invalid' && inside ? pathname + search : HOME
}
