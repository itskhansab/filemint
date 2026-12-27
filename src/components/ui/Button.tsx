import type { ComponentProps, ReactNode } from 'react'
import { cn } from '../../lib/utils'
import { Button as GlassButton } from '../glass/button'

const variants = { accent: 'default', primary: 'secondary', secondary: 'secondary', ghost: 'ghost', danger: 'destructive' } as const
const sizes = { sm: 'sm', md: 'default', lg: 'lg' } as const

type ButtonProps = Omit<ComponentProps<typeof GlassButton>, 'variant' | 'size'> & {
  variant?: keyof typeof variants
  size?: keyof typeof sizes
  icon?: ReactNode
  iconRight?: ReactNode
}

/** The names the tools use, drawn by glasscn. */
export function Button({ variant = 'secondary', size = 'md', icon, iconRight, children, type = 'button', className, ...props }: ButtonProps) {
  return (
    <GlassButton type={type} variant={variants[variant]} size={sizes[size]} className={cn(variant === 'accent' && size === 'lg' && 'max-sm:w-full', className)} {...props}>
      {icon}
      {children}
      {iconRight}
    </GlassButton>
  )
}
