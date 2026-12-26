'use client'

import { startTransition, useEffect } from 'react'
import { Button } from '@/components/panel/button'
import { useAction } from '@/components/panel/use-action'
import { signOut } from './actions'

/** Di dalam menu, gayanya mengikuti baris menunya. Di luar menu, bentuknya tombol biasa. */
export function SignOutButton({ inMenu }: { inMenu?: boolean }) {
  const { state, submit, pending } = useAction(signOut)
  const expired = state.status === 'error' && state.expired
  const Tag = inMenu ? 'button' : Button

  useEffect(() => {
    if (expired) location.replace('/asup')
  }, [expired])

  return (
    <Tag type="button" onClick={() => startTransition(() => submit(new FormData()))}>
      {pending ? 'Keluar...' : state.status === 'error' ? 'Belum bisa keluar, coba lagi' : 'Keluar'}
    </Tag>
  )
}
