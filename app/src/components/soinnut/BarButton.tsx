import type { LucideIcon } from 'lucide-react'

interface BarButtonProps {
  icon: LucideIcon
  text: string
  /** The shortcut, shown on hover. */
  keys: string
  disabled?: boolean
  onClick: () => void
}

/** A small mouse button of the keyboard grid; the focus stays in the grid, where its shortcut works. */
export function BarButton({ icon: Icon, text, keys, disabled = false, onClick }: BarButtonProps) {
  return (
    <button
      type="button"
      tabIndex={-1}
      title={keys}
      disabled={disabled}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className="inline-flex h-8 items-center gap-1 rounded-lg bg-primary/10 px-2.5 text-sm font-bold whitespace-nowrap active:translate-y-px disabled:opacity-40"
    >
      <Icon size={16} aria-hidden />
      {text}
    </button>
  )
}
