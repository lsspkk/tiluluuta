import { Check, Play, Square } from 'lucide-react'
import type { Candidate } from '../../lib/studio/generate'
import { T, fill } from '../../lib/texts/fi'

/** The book rule's id as its text key: `root.fifth.2` → `rootFifth2`, `two-feel` → `twoFeel`. */
const ruleKey = (id: string) => id.replace(/[.-]+(\w)/g, (_, c: string) => c.toUpperCase())

export function candidateName(c: Candidate): string {
  if (c.group === 'own') return T.studio.rules.own
  if (c.group === 'edit') return T.studio.rules.handEdit
  if (c.group === 'drummer' || c.group === 'pianist') return fill(T.studio.rules[c.group], { share: String(c.share ?? 0).replace('.', ',') })
  return T.studio.rules[ruleKey(c.rule)] ?? c.rule
}

interface Props {
  letter: string
  candidate: Candidate
  /** Playing with the band, alone, or not. */
  playing: 'band' | 'solo' | null
  /** This instrument's choice in the selection. */
  chosen: boolean
  onPlay: (solo: boolean) => void
  onChoose: () => void
  /** Given: the strip's steps are buttons that add or remove a hit (a drum card). */
  onToggle?: (step: number) => void
}

/** One way an instrument can play (ux-patterns §4 Tyylistudio, middle): play with the band, S alone, Valitse. */
export function RoundCard({ letter, candidate, playing, chosen, onPlay, onChoose, onToggle }: Props) {
  const steps = [...candidate.steps.slice(0, 16)]
  // The style's own pattern, always first: its own colour (ux-patterns §4 Tyylistudio).
  const own = candidate.group === 'own'
  const btn = (on: boolean) => `inline-flex h-7 w-7 items-center justify-center rounded-md text-xs font-bold active:translate-y-px ${on ? 'bg-primary text-white' : 'bg-primary/10'}`
  return (
    <div
      className={`flex flex-col gap-2 rounded-xl p-2.5 ${own ? (playing ? 'bg-highlight/20' : 'bg-highlight/10') : playing ? 'bg-primary/10' : 'bg-surface'} ${chosen ? 'ring-2 ring-primary' : ''}`}
    >
      <div className="flex items-baseline gap-3">
        <span className={`font-display-fun text-xl font-extrabold ${own ? 'text-highlight' : ''}`}>{letter}</span>
        <span className={`line-clamp-2 min-h-10 text-sm ${own ? 'font-bold text-highlight' : ''}`}>{candidateName(candidate)}</span>
      </div>
      <div className="flex gap-1" aria-hidden={!onToggle}>
        {[0, 1, 2, 3].map((beat) => (
          <div key={beat} className="flex flex-1 gap-px">
            {steps.slice(beat * 4, beat * 4 + 4).map((c, i) => {
              const k = beat * 4 + i
              const look = `flex-1 rounded-sm ${c === '.' ? 'bg-ink/10' : c === 'g' ? 'bg-primary/40' : 'bg-primary'}`
              return onToggle ? (
                <button
                  key={i}
                  type="button"
                  aria-label={fill(T.studio.step, { n: k + 1 })}
                  aria-pressed={c !== '.'}
                  onClick={() => onToggle(k)}
                  className={`h-7 ${look} hover:ring-2 hover:ring-primary/50`}
                />
              ) : (
                <div key={i} className={`h-5 ${look}`} />
              )
            })}
          </div>
        ))}
      </div>
      <div className="flex gap-2">
        <button type="button" aria-label={T.studio.band} aria-pressed={playing === 'band'} onClick={() => onPlay(false)} className={btn(playing === 'band')}>
          {playing === 'band' ? <Square size={12} fill="currentColor" aria-hidden /> : <Play size={12} fill="currentColor" aria-hidden />}
        </button>
        <button type="button" aria-label={T.studio.solo} aria-pressed={playing === 'solo'} onClick={() => onPlay(true)} className={btn(playing === 'solo')}>
          {playing === 'solo' ? <Square size={12} fill="currentColor" aria-hidden /> : 'S'}
        </button>
        <button type="button" aria-pressed={chosen} onClick={onChoose} className={`ml-auto inline-flex h-7 items-center gap-1 rounded-md px-1.5 text-xs font-bold active:translate-y-px ${chosen ? 'bg-primary text-white' : 'bg-primary/10'}`}>
          <Check size={12} aria-hidden />
          {T.studio.choose}
        </button>
      </div>
    </div>
  )
}
