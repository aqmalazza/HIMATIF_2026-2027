/**
 * Keterangan galat untuk catatan server. Galat Drizzle memuat nilai yang dikirim ke database,
 * misalnya email, token sesi, dan sidik kata sandi, jadi yang ditulis hanya perintah dan penyebabnya.
 */
export function describeError(error: unknown): string {
  if (!(error instanceof Error)) return 'Galat tanpa keterangan'
  const place = 'query' in error ? `, pada: ${String(error.query)}` : ''
  if (error.cause) return `${error.name}: ${describeError(error.cause)}${place}`
  const code = 'code' in error ? String(error.code) : ''
  // Kode 22 dari PostgreSQL berarti nilainya tidak terbaca, dan pesannya mengulang nilai itu.
  const message = code.startsWith('22') ? 'nilai yang dikirim ditolak' : error.message
  return `${error.name}: ${message}${code && ` (${code})`}`
}
