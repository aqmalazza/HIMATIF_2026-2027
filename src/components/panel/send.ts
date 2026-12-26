import { fail, idle, type ActionState } from '@/server/action/state'

export type ServerAction<Data> = (
  state: ActionState<Data>,
  form: FormData,
) => Promise<ActionState<Data>>

/**
 * Menjalankan tindakan server. Internet yang putus menjadi pesan biasa, bukan halaman galat, jadi
 * tulisan di form tidak hilang.
 */
export async function send<Data>(
  action: ServerAction<Data>,
  form: FormData,
): Promise<ActionState<Data>> {
  try {
    return await action(idle, form)
  } catch {
    return fail('Situs tidak bisa dihubungi. Periksa internet Anda, atau muat ulang halaman ini.')
  }
}
