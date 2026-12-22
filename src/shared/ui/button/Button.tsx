import type { ComponentProps } from 'react'
import './Button.css'

type ButtonProps = ComponentProps<'button'> & {
  variant: 'primary' | 'secondary' | 'quiet'
}

export function Button({ variant, className, type = 'button', ...props }: ButtonProps) {
  const classes = ['button', `button-${variant}`, className].filter(Boolean).join(' ')
  return <button {...props} type={type} className={classes} />
}
