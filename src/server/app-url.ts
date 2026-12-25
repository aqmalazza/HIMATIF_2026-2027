/** Alamat situs (K-05). Dibaca saat situs berjalan, jadi bisa diganti tanpa build ulang. */
export const appUrl = (path = '/') => new URL(path, process.env.APP_URL || 'http://localhost:3000')
