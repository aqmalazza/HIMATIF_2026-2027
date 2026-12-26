import type { ComponentProps } from 'react'
import { classes } from './classes'
import { Icon, type IconName } from './icon'
import css from './icon-button.module.css'

type IconButtonProps = Omit<ComponentProps<'button'>, 'children' | 'aria-label'> & {
  icon: IconName
  /** Dibacakan pembaca layar, dan tampil saat kursor berhenti di tombolnya. */
  label: string
}

/** Tombol tanpa tulisan, hanya untuk tindakan yang ikonnya sudah umum. */
export const IconButton = ({ icon, label, className, ...props }: IconButtonProps) => (
  <button
    type="button"
    aria-label={label}
    title={label}
    className={classes(css.tombol, className)}
    {...props}
  >
    <Icon name={icon} />
  </button>
)
