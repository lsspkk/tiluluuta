import { T, fill } from '../../lib/texts/fi'

const MIN = -12
const MAX = 12

interface Props {
  label: string
  /** dB, 0 = as the style has it. */
  gain: number
  onChange: (gain: number) => void
}

/** An instrument's volume in one part (ux-patterns §4 Tyylistudio, middle): −12 … +12 dB, a tick at 0. */
export function LaneVolume({ label, gain, onChange }: Props) {
  const text = `${gain > 0 ? '+' : gain < 0 ? '−' : ''}${Math.abs(gain)} dB`
  return (
    <div className="flex items-center gap-2">
      <div className="relative w-32">
        <input
          type="range"
          min={MIN}
          max={MAX}
          step={2}
          value={gain}
          aria-label={fill(T.studio.volume, { name: label })}
          aria-valuetext={text}
          onChange={(e) => onChange(Number(e.target.value))}
          className="h-7 w-full accent-primary"
        />
        {/* A tick under the middle of the track marks the style's own level. */}
        <span aria-hidden className="pointer-events-none absolute bottom-0 left-1/2 h-1.5 w-0.5 -translate-x-1/2 rounded-full bg-ink-muted" />
      </div>
      <span className={`w-12 shrink-0 text-right text-xs tabular-nums ${gain ? 'font-bold text-primary' : 'text-ink-muted'}`}>{text}</span>
    </div>
  )
}
