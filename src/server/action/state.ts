/** Hasil sebuah tindakan, dibaca form lewat useActionState. */
export type ActionState<Data = undefined> =
  | { status: 'idle' }
  | {
      status: 'ok'
      message?: string
      data: Data
      /** Halaman yang dibuka setelah semuanya tersimpan. */
      to?: string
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

export const fail = (message: string, fields?: Record<string, string>) =>
  ({ status: 'error', message, fields }) as const
