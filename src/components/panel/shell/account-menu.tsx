'use client'

import Link from 'next/link'
import type { ReactNode } from 'react'
import { classes } from '../classes'
import surface from '../surface.module.css'
import css from './account-menu.module.css'

export type Account = { name: string; role: string }

type AccountMenuProps = { account: Account; signOut: ReactNode }

/** Menu akun di bawah sisi kiri. Esc dan klik di luarnya ditangani popover bawaan peramban. */
export function AccountMenu({ account, signOut }: AccountMenuProps) {
  return (
    <>
      <button type="button" popoverTarget="menu-akun" className={css.tombol}>
        <span className="sr-only">Akun </span>
        <AccountName {...account} />
      </button>
      <div
        id="menu-akun"
        popover="auto"
        // Berpindah halaman tidak memuat ulang kerangkanya, jadi menunya ditutup sendiri.
        onClick={({ target, currentTarget }) => {
          if ((target as Element).closest('a')) currentTarget.hidePopover()
        }}
        className={classes(surface.melayang, css.sembul)}
      >
        <AccountLinks signOut={signOut} />
      </div>
    </>
  )
}

/** Huruf pertama nama depan dan nama belakang. */
function initials(name: string) {
  const words = name.replace('[CONTOH]', '').trim().split(/\s+/)
  return [words[0], words.length > 1 && words.at(-1)].map((word) => word && word[0]).join('')
}

/** Dipakai tombol akun dan panel Menu di HP. */
export const AccountName = ({ name, role }: Account) => (
  <span className={css.akun}>
    <span aria-hidden="true">{initials(name)}</span>
    <span>
      <b>{name}</b> <small>{role}</small>
    </span>
  </span>
)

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
