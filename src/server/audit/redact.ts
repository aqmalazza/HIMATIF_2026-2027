type Values = Record<string, unknown>

const SECRET = /password|token|secret|backupCodes|lastCode/i

/** Huruf pertama dan nama penyedianya saja. Orang kadang salah mengetik kata sandi di kolom email. */
export function maskEmail(email: string) {
  const at = email.lastIndexOf('@')
  return at > 0 ? `${email[0]}•••${email.slice(at)}` : '•••'
}

/** Empat angka terakhir, cukup untuk mengenali NIM atau nomor WhatsApp yang sudah diketahui. */
export const maskNumber = (value: string) => (value.length > 6 ? `•••${value.slice(-4)}` : '•••')

const masks: Record<string, (value: string) => string> = {
  email: maskEmail,
  nim: maskNumber,
  phone: maskNumber,
}

/** AUD-07: rahasia dibuang, sedangkan NIM dan kontak ditulis tersamar. */
export function redact(values: Values): Values {
  return Object.fromEntries(
    Object.entries(values)
      // Rahasia selalu berupa teks. Keterangan seperti mustChangePassword tetap dicatat.
      .filter(([name, value]) => typeof value === 'boolean' || !SECRET.test(name))
      .map(([name, value]) => [
        name,
        typeof value === 'string' && masks[name] ? masks[name](value) : value,
      ]),
  )
}

/** Hanya kolom yang nilainya benar-benar berubah. */
export function changedOnly<Next extends Values>(before: Values, after: Next) {
  const names = Object.keys(after).filter(
    (name) => JSON.stringify(before[name]) !== JSON.stringify(after[name]),
  )
  const pick = (values: Values) =>
    Object.fromEntries(names.map((name) => [name, values[name]])) as Partial<Next>
  return { before: pick(before), after: pick(after) }
}
