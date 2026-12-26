'use client'

import Link from 'next/link'
import type { ReactNode } from 'react'
import { classes } from '../classes'
import surface from '../surface.module.css'
import css from './account-menu.module.css'

export type Account = { name: string; role: string }

type AccountMenuProps = { account: Account; signOut: ReactNode }

/** Menu akun di ujung kanan header. Esc dan klik di luarnya ditangani popover bawaan peramban. */
export function AccountMenu({ account, signOut }: AccountMenuProps) {
  return (
    <>
      <button
        type="button"
        popoverTarget="menu-akun"
        aria-label={`Akun ${account.name}`}
        className={css.tombol}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="8.2" r="3.7" />
          <path d="M4.8 20c.6-3.7 3.5-5.8 7.2-5.8s6.6 2.1 7.2 5.8" />
        </svg>
      </button>
      <div
        id="menu-akun"
        popover="auto"
        // Berpindah halaman tidak memuat ulang header, jadi menunya ditutup sendiri.
        onClick={({ target, currentTarget }) => {
          if ((target as Element).closest('a')) currentTarget.hidePopover()
        }}
        className={classes(surface.terbalik, css.sembul)}
      >
        <p>
          <b>{account.name}</b>
          {account.role}
        </p>
        <AccountLinks signOut={signOut} />
      </div>
    </>
  )
}

/** Dipakai menu akun dan menu di layar kecil. */
export const AccountLinks = ({ signOut }: { signOut: ReactNode }) => (
  <ul className={css.pilihan}>
    <li>
      <Link href="/dashboard/akun" prefetch={false}>
        Akun saya
      </Link>
    </li>
    <li>
      <a href="/" target="_blank" rel="noopener">
        Lihat situs<span className="sr-only"> (membuka tab baru)</span>
      </a>
    </li>
    <li>{signOut}</li>
  </ul>
)
