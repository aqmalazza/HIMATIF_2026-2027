import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { PageTitle } from '@/components/panel/page-title'
import { HeaderBar } from '@/components/panel/shell/header'
import { ThemeToggle } from '@/components/theme/theme-toggle'
import { SetupScreen } from '@/features/auth/setup/setup-screen'
import { SignOutButton } from '@/features/auth/sign-out-button'
import { signedIn } from '@/server/auth/session'
import { isActionAnswer } from '@/server/request'

export const metadata: Metadata = { title: 'Siapkan akun' }

export default async function SetupPage() {
  const { setup, user } = await signedIn()
  // Tepat setelah kode dua langkah menyala, kode pemulihannya masih tampil di halaman ini.
  if (setup.length === 0 && !(await isActionAnswer())) redirect('/dashboard')

  return (
    <>
      <HeaderBar>
        <ThemeToggle />
        <SignOutButton />
      </HeaderBar>
      <main id="isi" className="wadah pb-16">
        <PageTitle aside={<p>Hanya sekali, sebelum dashboard terbuka.</p>}>Siapkan akun</PageTitle>
        <SetupScreen steps={setup} email={user.email} />
      </main>
    </>
  )
}
