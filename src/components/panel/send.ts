import { unstable_rethrow } from 'next/navigation'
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
  } catch (error) {
    // Halamannya sudah berpindah, jadi form yang ditinggalkan tidak perlu menulis kabar apa pun.
    if (isRedirect(error)) return idle
    return fail('Situs tidak bisa dihubungi. Periksa internet Anda, atau muat ulang halaman ini.')
  }
}

/** Next.js menyampaikan perpindahan halaman sebagai galat, padahal tindakannya berhasil. */
function isRedirect(error: unknown) {
  try {
    unstable_rethrow(error)
    return false
  } catch {
    return true
  }
}
