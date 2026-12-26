'use client'

import { ConfirmButton } from '@/components/panel/confirm-button'
import { deleteRole } from '../actions'

export const DeleteRole = ({ id, name }: { id: string; name: string }) => (
  <ConfirmButton
    label="Hapus"
    title="Hapus peran?"
    action={deleteRole}
    values={{ id }}
    confirmLabel="Hapus peran"
    waiting="Menghapus..."
    danger
  >
    <p>{name} dihapus permanen. Belum ada akun yang memakainya.</p>
  </ConfirmButton>
)
