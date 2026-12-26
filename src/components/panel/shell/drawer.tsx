'use client'

import { useRef, type ReactNode } from 'react'
import { classes } from '../classes'
import { IconButton } from '../icon-button'
import surface from '../surface.module.css'
import { AccountLinks, AccountName, type Account } from './account-menu'
import css from './drawer.module.css'
import { Menu, type MenuGroup } from './menu'

type DrawerProps = { menu: MenuGroup[]; account: Account; signOut: ReactNode }

/** Menu untuk layar kecil: panel dari sisi kanan (TMP-04). */
export function Drawer({ menu, account, signOut }: DrawerProps) {
  const drawer = useRef<HTMLDialogElement>(null)
  const close = () => drawer.current?.close()

  return (
    <div className={css.tempat}>
      <IconButton
        icon="menu"
        label="Menu"
        aria-haspopup="dialog"
        onClick={() => drawer.current?.showModal()}
      />
      <dialog
        ref={drawer}
        aria-label="Menu"
        // Klik di tautan, atau di luar panelnya, menutup menu.
        onClick={({ target, currentTarget }) => {
          if (target === currentTarget || (target as Element).closest('a')) close()
        }}
        className={classes(surface.melayang, css.laci)}
      >
        <div>
          <header>
            <AccountName {...account} />
            <IconButton icon="close" label="Tutup" onClick={close} />
          </header>
          <nav aria-label="Menu utama">
            <Menu groups={menu} />
          </nav>
          <AccountLinks signOut={signOut} />
        </div>
      </dialog>
    </div>
  )
}
