interface SegmentedControlProps<T extends string | number> {
  options: { value: T; label: string }[]
  value: T
  onChange: (value: T) => void
  /** Read by screen readers. */
  label: string
  className?: string
}

const COLS: Record<number, string> = { 2: 'grid-cols-2', 3: 'grid-cols-3', 4: 'grid-cols-4' }

/** A few exclusive options in one track, equal widths, the chosen one filled (ux-patterns B6). */
export function SegmentedControl<T extends string | number>({ options, value, onChange, label, className = '' }: SegmentedControlProps<T>) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={`grid gap-1 rounded-lg bg-primary/10 p-1 ${COLS[options.length] ?? 'grid-flow-col auto-cols-fr'} ${className}`}
    >
      {options.map((o) => {
        const active = o.value === value
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(o.value)}
            className={`h-9 truncate rounded-md px-1 text-sm whitespace-nowrap ${active ? 'bg-primary font-bold text-white shadow-sm' : 'text-ink'}`}
          >
            {o.label}
          </button>
        )
      })}
    </div>
  )
}
