import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { Brand } from '@/components/panel/brand'
import { ButtonLink } from '@/components/panel/button'
import { ThemeToggle } from '@/components/theme/theme-toggle'
import { SignInScreen } from '@/features/auth/sign-in/sign-in-screen'
import { returnPath } from '@/server/auth/return-path'
import { currentSession } from '@/server/auth/session'
import { challengedAccount } from '@/server/auth/sign-in-code'
import { isActionAnswer } from '@/server/request'
import css from './page.module.css'

export const metadata: Metadata = {
  title: 'Masuk',
  robots: { index: false, follow: false },
}

type SignInPageProps = { searchParams: Promise<{ ke?: string | string[] }> }

export default async function SignInPage({ searchParams }: SignInPageProps) {
  const { ke } = await searchParams
  const to = returnPath(Array.isArray(ke) ? ke[0] : ke)
  // Tepat setelah berhasil masuk, animasi lampunya sedang berjalan, dan perpindahannya diatur di
  // sign-in-screen.tsx.
  if (!(await isActionAnswer()) && (await currentSession())) redirect(to)

  return (
    <SignInScreen
      to={to}
      initialView={(await challengedAccount()) ? 'code' : 'password'}
      header={
        <header className={css.kepala}>
          <Brand href="/" />
          <ThemeToggle />
        </header>
      }
      footer={
        <footer>
          <ButtonLink href="/" look="teks">
            Kembali ke halaman utama
          </ButtonLink>
        </footer>
      }
    />
  )
}
