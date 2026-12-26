import type { ReactNode } from 'react'
import { Header } from '@/components/panel/shell/header'
import { SignOutButton } from '@/features/auth/sign-out-button'
import { requireSession } from '@/server/auth/session'
import { menuFor } from '../menu'

export default async function MainLayout({ children }: { children: ReactNode }) {
  const session = await requireSession()
  return (
    <>
      <Header
        links={menuFor(session)}
        account={{ name: session.user.name, role: session.role.name }}
        signOut={<SignOutButton inMenu />}
      />
      <main id="isi" className="wadah pb-16">
        {children}
      </main>
    </>
  )
}
