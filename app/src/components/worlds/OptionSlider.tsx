import type { ReactNode } from 'react'
import { Play, Square } from 'lucide-react'
import { IconButton } from '../ui/IconButton'
import { T, fill } from '../../lib/texts/fi'

interface OptionSliderProps {
  /** The option's name, or how it leads into the change. */
  children: ReactNode
  /** 0–9, as the arranger weighs it (lib/styles/pick.ts). */
  weight: number
  /** Percent of the times the band picks it where it competes (lib/styles/moves.ts shareOf). */
  share: number
  playing: boolean
  onPlay: () => void
  onWeight: (weight: number) => void
}

/** One option of a style (ux-patterns §4 Style worlds): play, name, how often as a 0–9 slider, the share beside it. */
export function OptionSlider({ children, weight, share, playing, onPlay, onWeight }: OptionSliderProps) {
  return (
    <div className={`flex h-11 items-center gap-1.5 rounded-lg bg-surface pr-2 text-sm ${weight === 0 ? 'opacity-50' : ''}`}>
      <IconButton icon={playing ? Square : Play} label={playing ? T.paja.stop : T.paja.play} variant="text" pressed={playing} onClick={onPlay} className="h-10! w-10!" />
      <span className="w-28 shrink-0 truncate font-semibold">{children}</span>
      <input
        type="range"
        min={0}
        max={9}
        step={1}
        value={weight}
        aria-label={T.paja.weight}
        aria-valuetext={fill(T.worlds.share, { n: share })}
        onChange={(e) => onWeight(Number(e.target.value))}
        className="h-8 min-w-0 flex-1 accent-primary"
      />
      <span className="w-10 shrink-0 text-right text-xs text-ink-muted tabular-nums">{share} %</span>
    </div>
  )
}
