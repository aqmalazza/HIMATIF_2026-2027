import type { ReactNode } from 'react'
import { ThemeToggle } from '@/components/theme/theme-toggle'
import { Brand } from '../brand'
import { classes } from '../classes'
import { AccountMenu, type Account } from './account-menu'
import { Drawer } from './drawer'
import { Menu, type MenuGroup } from './menu'
import css from './shell.module.css'

type ShellProps = {
  menu: MenuGroup[]
  account: Account
  signOut: ReactNode
  children: ReactNode
}

/** Kerangka dashboard: menu di sisi kiri, isi di kanan. Di HP sisi kirinya menjadi bilah atas (TMP-04). */
export const Shell = ({ menu, account, signOut, children }: ShellProps) => (
  <div className={css.kerangka}>
    <header className={classes(css.bilah, css.sisi)}>
      <a href="#isi" className={css.lompat}>
        Langsung ke isi
      </a>
      <Brand href="/dashboard" subtitle="Dashboard" compact />
      <nav aria-label="Menu utama" className={css.menu}>
        <Menu groups={menu} />
      </nav>
      <div className={css.alat}>
        <AccountMenu account={account} signOut={signOut} />
        <ThemeToggle />
        <Drawer menu={menu} account={account} signOut={signOut} />
      </div>
    </header>
    <main id="isi" className={css.isi}>
      {children}
    </main>
  </div>
)

type PlainShellProps = { tools: ReactNode; children: ReactNode }

/** Untuk halaman yang belum punya menu, yaitu penyiapan akun. */
export const PlainShell = ({ tools, children }: PlainShellProps) => (
  <>
    <header className={css.bilah}>
      <Brand href="/dashboard" subtitle="Dashboard" compact />
      <div className={css.alat}>{tools}</div>
    </header>
    <main id="isi" className={classes(css.isi, css.sempit)}>
      {children}
    </main>
  </>
)
