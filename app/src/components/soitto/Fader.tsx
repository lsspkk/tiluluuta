import { useRef } from 'react'


interface FaderProps {
  label: string
  value: number
  max: number
  /** The normal level, marked on the groove. */
  normal: number
  /** The channel's colour (a bg- class): a shade of the app's blue. */
  colour: string
  /** Dimmed and fixed: the song's styles have nothing on this channel (no drums). */
  disabled?: boolean
  onChange: (value: number) => void
}

/**
 * One channel fader in the style pads' look (ux-patterns §4 Soitto, style panel; Task 118): a strip
 * like a pad, a dark groove, a flat white cap that slides up and down (up is louder), a mark at
 * normal, the name in small capitals under it. Drag or tap on the strip; arrow keys, Home, End.
 */
export function Fader({ label, value, max, normal, colour, disabled = false, onChange }: FaderProps) {
  const track = useRef<HTMLDivElement>(null)
  const at = (clientY: number) => {
    const r = track.current?.getBoundingClientRect()
    if (!r) return value
    const share = 1 - (clientY - r.top) / r.height
    return Math.max(0, Math.min(max, Math.round(share * max)))
  }
  const set = (v: number) => !disabled && v !== value && onChange(v)
  const pct = (v: number) => `${(v / max) * 100}%`

  return (
    <div
      role="slider"
      tabIndex={disabled ? -1 : 0}
      aria-label={label}
      aria-disabled={disabled || undefined}
      aria-orientation="vertical"
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId)
        set(at(e.clientY))
      }}
      onPointerMove={(e) => {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) set(at(e.clientY))
      }}
      onKeyDown={(e) => {
        const next = e.key === 'ArrowUp' || e.key === 'ArrowRight' ? value + 1 : e.key === 'ArrowDown' || e.key === 'ArrowLeft' ? value - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? max : null
        if (next === null) return
        e.preventDefault()
        set(Math.max(0, Math.min(max, next)))
      }}
      className={`flex min-w-0 flex-1 touch-none flex-col items-center gap-1 rounded-lg bg-white/5 px-1 pt-2.5 pb-1.5 select-none focus-visible:outline-2 focus-visible:outline-white ${disabled ? 'opacity-40' : ''}`}
    >
      {/* Where the cap and the normal mark sit, as CSS variables (as ChordSheet's --top) */}
      <div ref={track} className="relative my-2 h-30 w-full" style={{ '--at': pct(value), '--normal': pct(normal) } as React.CSSProperties}>
        {/* The scale: a tick per step on the left, the normal one longer and brighter (HIG: tick marks for the scale) */}
        {Array.from({ length: max + 1 }, (_, i) => (
          <span
            key={i}
            aria-hidden
            className={`absolute right-1/2 mr-2.5 h-px translate-y-1/2 ${i === normal ? 'w-2.5 bg-white/50' : 'w-1.5 bg-white/20'}`}
            style={{ bottom: pct(i) }}
          />
        ))}
        {/* The groove, filled in the channel's blue up to the cap (HIG: the track fills to the thumb) */}
        <span aria-hidden className="absolute inset-y-0 left-1/2 w-1 -translate-x-1/2 rounded-full bg-black/60" />
        <span aria-hidden className={`absolute bottom-0 left-1/2 h-[var(--at)] w-1 -translate-x-1/2 rounded-full opacity-80 ${colour}`} />
        {/* The cap, the three tried caps in one: a pad's rounded shape, a desk cap's
            light metal body, and its indicator line across the middle, drawn as a thin stripe in the
            channel's blue; a crisp edge and a tight shadow, no bevel */}
        <span
          aria-hidden
          className={`absolute bottom-[var(--at)] left-1/2 flex h-6 w-9 -translate-x-1/2 translate-y-1/2 items-center rounded-[5px] border border-black/40 bg-linear-to-b from-slate-100 to-slate-400 px-1.5 shadow-[0_1px_1px_rgb(0_0_0/0.5)]`}
        >
          <span className={`h-[3px] w-full rounded-full ${colour}`} />
        </span>
      </div>
      <span className="w-full truncate text-center text-[10px] leading-tight font-bold tracking-wide text-white/70 uppercase">{label}</span>
    </div>
  )
}
