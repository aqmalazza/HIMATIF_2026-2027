'use client'

import { ActionForm } from '@/components/panel/action-form'
import { useAction } from '@/components/panel/use-action'
import { AccountFields } from '../account-fields'
import { updateAccount } from '../actions'
import type { Account, RoleOption } from '../queries'

type EditAccountProps = {
  account: Pick<Account, 'id' | 'name' | 'email' | 'role' | 'endsOn'>
  roles: RoleOption[] | null
  today: string
}

export function EditAccount({ account, roles, today }: EditAccountProps) {
  const action = useAction(updateAccount)
  return (
    <ActionForm {...action} wide editing label="Simpan">
      <input type="hidden" name="id" value={account.id} readOnly />
      <AccountFields
        state={action.state}
        account={{ ...account, roleId: account.role.id }}
        roles={roles}
        today={today}
      />
    </ActionForm>
  )
}
