/** Penanda supaya Excel membaca hurufnya sebagai UTF-8. */
const UTF8_MARK = '\uFEFF'

/** AMN-15: isi yang diawali tanda rumus diberi petik tunggal, jadi Excel membacanya sebagai teks. */
const cell = (text: string) =>
  `"${text.replace(/^[=+\-@\t\r\n＝＋－＠]/, "'$&").replaceAll('"', '""')}"`

/**
 * Berkas CSV dari baris data. `columns` berisi judul setiap kolom dan cara membaca isinya. Kolomnya
 * dipisah titik koma, karena koma dipakai Excel berbahasa Indonesia untuk angka desimal.
 */
export function toCsv<Row>(rows: Row[], columns: Record<string, (row: Row) => string | null>) {
  const read = Object.values(columns)
  const lines = [Object.keys(columns), ...rows.map((row) => read.map((value) => value(row) ?? ''))]
  return UTF8_MARK + lines.map((line) => `${line.map(cell).join(';')}\r\n`).join('')
}
