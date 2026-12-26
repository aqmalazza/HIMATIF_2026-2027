import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { PageTitle } from '@/components/panel/page-title'
import { PlainShell } from '@/components/panel/shell/shell'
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
    <PlainShell
      tools={
        <>
          <ThemeToggle />
          <SignOutButton />
        </>
      }
    >
      <PageTitle>Siapkan akun</PageTitle>
      <SetupScreen steps={setup} email={user.email} />
    </PlainShell>
  )
}
