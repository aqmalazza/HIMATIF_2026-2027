import type { ComponentProps } from 'react'
import css from './checkbox.module.css'
import { classes } from './classes'

/** Kotak centang beserta tulisannya, yang juga bisa ditekan. */
export const Checkbox = ({
  children,
  className,
  ...input
}: Omit<ComponentProps<'input'>, 'type'>) => (
  <label className={classes(css.centang, className)}>
    <input type="checkbox" {...input} />
    <span>{children}</span>
  </label>
)
