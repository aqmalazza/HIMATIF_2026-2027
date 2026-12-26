/**
 * Keterangan galat untuk catatan server. Galat Drizzle memuat isi perintahnya, termasuk email dan
 * sidik kata sandi, jadi yang ditulis hanya penyebabnya.
 */
export function describeError(error: unknown): string {
  if (!(error instanceof Error)) return 'Galat tanpa keterangan'
  if (error.cause) return `${error.name}: ${describeError(error.cause)}`
  const code = 'code' in error ? ` (${String(error.code)})` : ''
  return `${error.name}: ${error.message}${code}`
}
