import { MAX_BPM, MIN_BPM } from '../../lib/song/song'
import { tempoTermOf } from '../../lib/song/tempoTerms'
import { T } from '../../lib/texts/fi'

interface TempoSliderProps {
  bpm: number
  onChange: (bpm: number) => void
}

/**
 * Tick marks every 25 BPM: left offset on the track, (bpm − 40) / 160, as literal Tailwind
 * classes (no inline styles; the classes must be written out for Tailwind to find them). The unit
 * test checks the numbers.
 */
export const TICK_LEFT: Record<number, string> = {
  50: 'left-[6.25%]',
  75: 'left-[21.875%]',
  100: 'left-[37.5%]',
  125: 'left-[53.125%]',
  150: 'left-[68.75%]',
  175: 'left-[84.375%]',
  200: 'left-[100%]',
}

/**
 * Rough tempo: the current Italian tempo word big in handwriting, centred, then a slider 40–200
 * with a tick every 25 (ux-patterns §4 Soitto, tempo panel).
 */
export function TempoSlider({ bpm, onChange }: TempoSliderProps) {
  return (
    <div>
      <p className="font-hand text-center text-lg leading-6 font-semibold text-primary">
        {T.tempoTerms[tempoTermOf(bpm)]}
      </p>
      <input
        type="range"
        min={MIN_BPM}
        max={MAX_BPM}
        step={1}
        value={bpm}
        aria-label={T.soitto.slider}
        onChange={(e) => onChange(Number(e.target.value))}
        className="block h-8 w-full accent-primary"
      />
      {/* px-2.5: the thumb's centre never reaches the track's very ends; the ticks follow it. */}
      <div aria-hidden className="relative h-2 px-2.5">
        <div className="relative h-full">
          {Object.entries(TICK_LEFT).map(([bpmAt, left]) => (
            <span key={bpmAt} className={`absolute top-0 h-1.5 w-0.5 -translate-x-1/2 rounded-full bg-ink-muted/60 ${left}`} />
          ))}
        </div>
      </div>
    </div>
  )
}
