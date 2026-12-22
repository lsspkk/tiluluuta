import { useRef, useState } from 'react'
import { Hand, RotateCcw } from 'lucide-react'
import { Button } from '../ui/Button'
import { TempoSlider } from './TempoSlider'
import { createTapTempo } from '../../lib/audio/tapTempo'
import { T } from '../../lib/texts/fi'

interface TempoPanelProps {
  bpm: number
  /** Sets the tempo; the caller clamps it to the allowed range. */
  onChange: (bpm: number) => void
  /** The tempo of the song's style (Task 156); a button brings it back when the tempo differs. */
  styleBpm: number
  onStyleBpm: () => void
}

/** The tempo panel of the player: the tempo slider, then −10 −1 [tap] +1 +10, then the style's tempo when it differs (ux-patterns §4 Soitto). */
export function TempoPanel({ bpm, onChange, styleBpm, onStyleBpm }: TempoPanelProps) {
  const tapTempo = useRef(createTapTempo())
  const [taps, setTaps] = useState(0)
  const reset = useRef<ReturnType<typeof setTimeout>>(undefined)

  function handleTap() {
    const next = tapTempo.current.tap()
    setTaps(tapTempo.current.count())
    if (next) onChange(next)
    // The tap counter forgets a run after 2 s of silence; so does the label.
    clearTimeout(reset.current)
    reset.current = setTimeout(() => setTaps(0), 2000)
  }

  const step = (delta: number, label: string) => (
    <Button onClick={() => onChange(bpm + delta)} className="w-12 shrink-0 px-0">
      {label}
    </Button>
  )

  return (
    <div className="flex flex-col gap-2 border-t border-ink/10 px-2 pt-2 whitespace-nowrap">
      <TempoSlider bpm={bpm} onChange={onChange} />
      <div className="flex items-center gap-1">
        {step(-10, '−10')}
        {step(-1, '−1')}
        <Button onClick={handleTap} icon={Hand} className="min-w-0 flex-1 px-2">
          {taps > 0 && taps < 4 ? `${taps}/4` : T.soitto.tapAlong}
        </Button>
        {step(1, '+1')}
        {step(10, '+10')}
      </div>
      {bpm !== styleBpm && (
        <Button onClick={onStyleBpm} icon={RotateCcw} className="w-full">
          {T.soitto.styleTempo.replace('{n}', String(styleBpm))}
        </Button>
      )}
    </div>
  )
}
