import type { ReactNode } from 'react'
import { ThemeToggle } from '@/components/theme/theme-toggle'
import { Brand } from '../brand'
import { classes } from '../classes'
import { AccountMenu, type Account } from './account-menu'
import { Drawer } from './drawer'
import css from './header.module.css'
import { MenuLinks, type MenuLink } from './menu-links'

type HeaderProps = { links: MenuLink[]; account: Account; signOut: ReactNode }

/** Header dashboard, dengan susunan yang sama seperti header landing page (TMP-04). */
export const Header = ({ links, account, signOut }: HeaderProps) => (
  <HeaderBar>
    <nav aria-label="Menu utama" className={css.menu}>
      <ul>
        <MenuLinks links={links} />
      </ul>
    </nav>
    <div className={css.alat}>
      <ThemeToggle />
      <AccountMenu account={account} signOut={signOut} />
      <Drawer links={links} account={account} signOut={signOut} />
    </div>
  </HeaderBar>
)

/** Bilah atasnya saja, dengan logo di kiri. Dipakai juga halaman yang belum punya menu. */
export const HeaderBar = ({ children }: { children: ReactNode }) => (
  <header className={css.bilah}>
    <a href="#isi" className={css.lompat}>
      Langsung ke isi
    </a>
    <div className={classes('wadah', css.isi)}>
      <Brand href="/dashboard" subtitle="Dashboard" />
      {children}
    </div>
  </header>
)
