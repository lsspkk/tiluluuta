import type { ReactNode } from 'react'

interface ChipProps {
  children: ReactNode
  onClick: () => void
  active?: boolean
}

/** A toggle chip (ux-patterns §3 Chip): h-9, a 44 px hit area, filled when chosen. */
export function Chip({ children, onClick, active = false }: ChipProps) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`relative h-9 rounded-lg px-3 text-sm whitespace-nowrap before:absolute before:-inset-y-1 before:inset-x-0 before:content-[''] active:translate-y-px ${
        active ? 'bg-primary font-bold text-white' : 'bg-primary/10 text-ink'
      }`}
    >
      {children}
    </button>
  )
}
