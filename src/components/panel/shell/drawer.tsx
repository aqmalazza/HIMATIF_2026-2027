'use client'

import { useRef, type ReactNode } from 'react'
import { Button } from '../button'
import { classes } from '../classes'
import surface from '../surface.module.css'
import { AccountLinks, type Account } from './account-menu'
import css from './drawer.module.css'
import { MenuLinks, type MenuLink } from './menu-links'

type DrawerProps = { links: MenuLink[]; account: Account; signOut: ReactNode }

/** Menu untuk layar kecil: panel dari sisi kanan (TMP-04). */
export function Drawer({ links, account, signOut }: DrawerProps) {
  const drawer = useRef<HTMLDialogElement>(null)
  const close = () => drawer.current?.close()

  return (
    <div className={css.tempat}>
      <Button aria-haspopup="dialog" onClick={() => drawer.current?.showModal()}>
        Menu
      </Button>
      <dialog
        ref={drawer}
        aria-label="Menu"
        // Klik di tautan, atau di luar panelnya, menutup menu.
        onClick={({ target, currentTarget }) => {
          if (target === currentTarget || (target as Element).closest('a')) close()
        }}
        className={classes(surface.terbalik, css.laci)}
      >
        <div>
          <Button onClick={close}>Tutup</Button>
          <nav aria-label="Menu utama">
            <ul>
              <MenuLinks links={links} />
            </ul>
          </nav>
          <p>
            {account.name}, {account.role}
          </p>
          <AccountLinks signOut={signOut} />
        </div>
      </dialog>
    </div>
  )
}
