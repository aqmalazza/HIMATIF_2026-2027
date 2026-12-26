'use client'

import { DialogButton } from '@/components/panel/dialog-button'
import { deleteRole } from '../actions'

export const DeleteRole = ({ id, name }: { id: string; name: string }) => (
  <DialogButton
    label="Hapus"
    title="Hapus peran?"
    action={deleteRole}
    values={{ id }}
    submitLabel="Hapus peran"
    waiting="Menghapus..."
    danger
  >
    <p>{name} dihapus permanen. Belum ada akun yang memakainya.</p>
  </DialogButton>
)
