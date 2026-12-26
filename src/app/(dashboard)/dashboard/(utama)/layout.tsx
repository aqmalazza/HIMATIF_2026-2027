import type { ReactNode } from 'react'
import { Shell } from '@/components/panel/shell/shell'
import { SignOutButton } from '@/features/auth/sign-out-button'
import { requireSession } from '@/server/auth/session'
import { menuFor } from '../menu'

export default async function MainLayout({ children }: { children: ReactNode }) {
  const session = await requireSession()
  return (
    <Shell
      menu={menuFor(session)}
      account={{ name: session.user.name, role: session.role.name }}
      signOut={<SignOutButton inMenu />}
    >
      {children}
    </Shell>
  )
}
