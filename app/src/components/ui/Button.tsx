import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

export type ButtonVariant = 'filled' | 'tonal' | 'text' | 'danger'

interface ButtonProps {
  children: ReactNode
  onClick: () => void
  /** filled = the screen's one main action; tonal = secondary; text = minor; danger = destructive. */
  variant?: ButtonVariant
  size?: 'md' | 'lg'
  icon?: LucideIcon
  className?: string
  disabled?: boolean
  /** Screen reader label when the visible word is not enough (e.g. "+1"). */
  ariaLabel?: string
}

export const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  filled: 'bg-primary text-white shadow-sm',
  tonal: 'bg-primary/10 text-ink',
  text: 'bg-transparent text-primary',
  danger: 'bg-red-600 text-white',
}

/** The app's button (ux-patterns §1 B1–B5, §3). Use filled once per screen. */
export function Button({ children, onClick, variant = 'tonal', size = 'md', icon: Icon, className = '', disabled = false, ariaLabel }: ButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 font-bold whitespace-nowrap active:translate-y-px disabled:opacity-40 ${
        size === 'lg' ? 'h-14 text-lg' : 'h-11 text-base'
      } ${VARIANT_CLASSES[variant]} ${className}`}
    >
      {Icon && <Icon size={size === 'lg' ? 24 : 20} aria-hidden />}
      {children}
    </button>
  )
}
