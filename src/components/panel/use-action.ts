import { useActionState } from 'react'
import { idle, type ActionState } from '@/server/action/state'
import { send, type ServerAction } from './send'

/** Menjalankan satu tindakan server dari sebuah form, dan menyimpan jawabannya. */
export function useAction<Data>(action: ServerAction<Data>) {
  const [state, submit, pending] = useActionState(
    (_: ActionState<Data>, form: FormData) => send(action, form),
    idle,
  )
  return { state, submit, pending }
}
