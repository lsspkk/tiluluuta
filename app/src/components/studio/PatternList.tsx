import { Pencil, Play, Square, Trash2 } from 'lucide-react'
import { IconButton } from '../ui/IconButton'
import type { BandPattern } from '../../lib/studio/bands'
import { T, fill } from '../../lib/texts/fi'

interface Props {
  patterns: BandPattern[]
  editing: string | null
  playing: string | null
  shareOf: (id: string) => number
  onPlay: (id: string) => void
  onEdit: (id: string) => void
  onDelete: (id: string) => void
  onWeight: (id: string, weight: number) => void
}

/** A part's band patterns (ux-patterns §4 Tyylistudio, left): play, edit, delete, how often. */
export function PatternList({ patterns, editing, playing, shareOf, onPlay, onEdit, onDelete, onWeight }: Props) {
  if (!patterns.length) return <p className="text-sm text-ink-muted">{T.studio.noPatterns}</p>
  return (
    <ul className="flex flex-col gap-2">
      {patterns.map((p) => (
        <li key={p.id} className={`flex flex-col gap-1 rounded-xl bg-surface p-2 ${editing === p.id ? 'ring-2 ring-primary' : ''}`}>
          <div className="flex items-center gap-1">
            <span className="flex-1 pl-1 font-bold">{fill(T.studio.patternName, { n: p.n })}</span>
            <IconButton icon={playing === p.id ? Square : Play} label={T.studio.playPattern} variant="text" pressed={playing === p.id} onClick={() => onPlay(p.id)} />
            <IconButton icon={Pencil} label={T.studio.edit} variant="text" onClick={() => onEdit(p.id)} />
            <IconButton icon={Trash2} label={T.studio.delete} variant="text" onClick={() => onDelete(p.id)} />
          </div>
          <div className={`flex items-center gap-1.5 ${p.weight === 0 ? 'opacity-50' : ''}`}>
            <input
              type="range"
              min={0}
              max={9}
              step={1}
              value={p.weight}
              aria-label={T.paja.weight}
              aria-valuetext={fill(T.worlds.share, { n: shareOf(p.id) })}
              onChange={(e) => onWeight(p.id, Number(e.target.value))}
              className="h-8 min-w-0 flex-1 accent-primary"
            />
            <span className="w-10 shrink-0 text-right text-xs text-ink-muted tabular-nums">{shareOf(p.id)} %</span>
          </div>
        </li>
      ))}
    </ul>
  )
}
