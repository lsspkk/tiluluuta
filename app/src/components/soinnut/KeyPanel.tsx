import { useState } from 'react'
import { ChevronDown, ChevronUp } from 'lucide-react'
import { Button } from '../ui/Button'
import { IconButton } from '../ui/IconButton'
import { SegmentedControl } from '../ui/SegmentedControl'
import { ROOT_COLORS, rootName, rootNames } from '../../lib/theory/chords'
import type { Key, Mode } from '../../lib/theory/key'
import { fill, T } from '../../lib/texts/fi'

interface KeyPanelProps {
  songKey: Key
  /** True while the key is found from the roots (not chosen yet). */
  guessed?: boolean
  onChange: (key: Key) => void
  /** Moves the whole song up or down by semitones (Task 22a). */
  onTranspose: (steps: number) => void
}

/**
 * "Key: A minor (guessed)" with a button that opens the note and major/minor choice (choosing fixes
 * the key: the chords stay, their kinds follow the key) and the transpose stepper (the whole song
 * moves, the kinds stay; ux-patterns §4 Soinnut).
 */
export function KeyPanel({ songKey, guessed = false, onChange, onTranspose }: KeyPanelProps) {
  const [choosing, setChoosing] = useState(false)
  const name = fill(songKey.mode === 'minor' ? T.soinnut.keyMinor : T.soinnut.keyMajor, { root: rootName(songKey.tonic, songKey) })

  return (
    <section className="mx-3 mb-2 rounded-2xl bg-surface p-2">
      <div className="flex items-center gap-3">
        <span className="text-sm text-ink-muted">{T.soinnut.key}</span>
        <span className="flex min-w-0 flex-1 items-baseline gap-1.5 whitespace-nowrap">
          <span className="font-display-fun text-xl font-extrabold">{name}</span>
          {guessed && <span className="text-xs text-ink-muted">{T.soinnut.keyGuessed}</span>}
        </span>
        <IconButton icon={choosing ? ChevronUp : ChevronDown} label={T.soinnut.changeKey} pressed={choosing} onClick={() => setChoosing(!choosing)} />
      </div>
      {choosing && (
        <div className="mt-3 flex flex-col gap-2">
          <div className="grid grid-cols-6 gap-1.5">
            {rootNames(songKey).map((n, tonic) => (
              <button
                key={n}
                type="button"
                onClick={() => onChange({ ...songKey, tonic })}
                className={`font-display-fun h-11 rounded-lg text-lg font-extrabold ${ROOT_COLORS[tonic]} ${
                  tonic === songKey.tonic ? 'ring-4 ring-ink' : ''
                }`}
              >
                {n}
              </button>
            ))}
          </div>
          <SegmentedControl<Mode>
            label={T.soinnut.key}
            value={songKey.mode}
            onChange={(mode) => onChange({ ...songKey, mode })}
            options={[
              { value: 'major', label: T.qualities.maj },
              { value: 'minor', label: T.qualities.min },
            ]}
          />
          <div className="flex items-center gap-2 whitespace-nowrap">
            <span className="min-w-0 flex-1 text-sm leading-tight text-ink-muted">{T.soinnut.transpose}</span>
            <Button onClick={() => onTranspose(-1)} className="w-14 shrink-0 px-0" ariaLabel={T.soinnut.transposeDown}>
              −1
            </Button>
            <Button onClick={() => onTranspose(1)} className="w-14 shrink-0 px-0" ariaLabel={T.soinnut.transposeUp}>
              +1
            </Button>
          </div>
        </div>
      )}
    </section>
  )
}
