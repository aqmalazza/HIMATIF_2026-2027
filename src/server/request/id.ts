/** Nomor data dari alamat halaman. Yang bentuknya salah akan ditolak database sebagai galat. */
export const isId = (text: unknown): text is string =>
  typeof text === 'string' && /^[\da-f]{8}(-[\da-f]{4}){3}-[\da-f]{12}$/i.test(text)
