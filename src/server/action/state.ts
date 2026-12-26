/** Hasil sebuah tindakan, dibaca form lewat useActionState. */
export type ActionState<Data = undefined> =
  | { status: 'idle' }
  | {
      status: 'ok'
      message?: string
      data: Data
      /** Halaman yang dibuka setelah semuanya tersimpan. */
      to?: string
      /** Isinya sama dengan yang sudah tersimpan, jadi tidak ada perubahan maupun jejaknya. */
      unchanged?: true
    }
  | {
      status: 'error'
      message: string
      /** Keterangan per isian. */
      fields?: Record<string, string>
      /** Sesinya berakhir. Isian tetap ada di layar, dan pengguna diminta masuk lagi. */
      expired?: true
    }

export const idle = { status: 'idle' } as const

export const done = <Data>(data: Data, message?: string) =>
  ({ status: 'ok', data, message }) as const

/** Berhasil, lalu pindah ke halaman lain. */
export const doneAt = (to: string) => ({ status: 'ok', data: undefined, to }) as const

/** Disimpan tanpa mengubah apa pun. Pintunya membatalkan transaksinya dan tidak meminta jejak. */
export const unchanged = () =>
  ({ status: 'ok', data: undefined, message: 'Tidak ada yang berubah.', unchanged: true }) as const

export const fail = (message: string, fields?: Record<string, string>) =>
  ({ status: 'error', message, fields }) as const
