import type { LucideIcon } from 'lucide-react'
import { VARIANT_CLASSES } from './Button'

interface IconButtonProps {
  icon: LucideIcon
  /** Read by screen readers (ux-patterns I3). */
  label: string
  onClick: () => void
  variant?: 'tonal' | 'text'
  disabled?: boolean
  pressed?: boolean
  className?: string
}

/** A 44 px square button with one Lucide icon (ux-patterns §3). */
export function IconButton({ icon: Icon, label, onClick, variant = 'tonal', disabled = false, pressed, className = '' }: IconButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      aria-pressed={pressed}
      className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl active:translate-y-px disabled:opacity-40 ${
        pressed ? 'bg-primary text-white' : VARIANT_CLASSES[variant]
      } ${className}`}
    >
      <Icon size={20} aria-hidden />
    </button>
  )
}
