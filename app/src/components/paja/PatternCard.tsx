import type { ReactNode } from 'react'
import { Minus, Play, Plus, Square } from 'lucide-react'
import { IconButton } from '../ui/IconButton'
import { T, fill } from '../../lib/texts/fi'

interface PatternCardProps {
  name: string
  beats: number
  weight: number
  selected: boolean
  playing: boolean
  onSelect: () => void
  onPlay: () => void
  onWeight: (weight: number) => void
  /** The selected card's editors (masks, grid). */
  children?: ReactNode
}

/** One pattern of a lane (ux-patterns §4 Kuviopaja): name and length, the weight in steps, play. */
export function PatternCard({ name, beats, weight, selected, playing, onSelect, onPlay, onWeight, children }: PatternCardProps) {
  return (
    <section className={`rounded-xl bg-surface p-2 ${selected ? 'ring-2 ring-primary' : ''}`}>
      <div className="flex items-center gap-1">
        <button type="button" onClick={onSelect} className="h-11 min-w-0 flex-1 truncate text-left">
          <span className="font-bold">{name}</span>
          <span className="ml-2 text-sm text-ink-muted">{fill(T.paja.beats, { n: beats })}</span>
        </button>
        <span className="sr-only">{T.paja.weight}</span>
        <IconButton icon={Minus} label={T.paja.less} variant="text" disabled={weight <= 0} onClick={() => onWeight(weight - 1)} />
        <span className="w-6 text-center text-lg font-bold tabular-nums">{weight}</span>
        <IconButton icon={Plus} label={T.paja.more} variant="text" disabled={weight >= 9} onClick={() => onWeight(weight + 1)} />
        <IconButton icon={playing ? Square : Play} label={playing ? T.paja.stop : T.paja.play} pressed={playing} onClick={onPlay} />
      </div>
      {selected && children && <div className="mt-2 flex flex-col gap-3">{children}</div>}
    </section>
  )
}
