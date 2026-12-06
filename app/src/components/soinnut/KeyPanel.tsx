import { useState } from 'react'
import { ROOT_COLORS, ROOT_NAMES } from '../../lib/theory/chords'
import type { Key, Mode } from '../../lib/theory/key'
import { fill, T } from '../../lib/texts/fi'

interface KeyPanelProps {
  songKey: Key
  onChange: (key: Key) => void
}

/** "Key: A minor" with a button that opens the note and major/minor choice. */
export function KeyPanel({ songKey, onChange }: KeyPanelProps) {
  const [choosing, setChoosing] = useState(false)
  const name = fill(songKey.mode === 'minor' ? T.soinnut.keyMinor : T.soinnut.keyMajor, { root: ROOT_NAMES[songKey.tonic] })

  return (
    <section className="mx-3 mb-2 rounded-2xl bg-surface p-2">
      <div className="flex items-center gap-3">
        <span className="text-sm text-ink-muted">{T.soinnut.key}</span>
        <span className="font-display-fun flex-1 text-xl font-extrabold whitespace-nowrap">{name}</span>
        <button
          type="button"
          onClick={() => setChoosing(!choosing)}
          className="h-9 rounded-lg border-2 border-control px-3 text-sm font-bold"
        >
          {T.soinnut.changeKey}
        </button>
      </div>
      {choosing && (
        <div className="mt-3 flex flex-col gap-2">
          <div className="grid grid-cols-6 gap-1.5">
            {ROOT_NAMES.map((n, tonic) => (
              <button
                key={n}
                type="button"
                onClick={() => onChange({ ...songKey, tonic })}
                className={`font-display-fun h-10 rounded-lg text-lg font-extrabold ${ROOT_COLORS[tonic]} ${
                  tonic === songKey.tonic ? 'ring-4 ring-control' : ''
                }`}
              >
                {n}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-2">
            {(['major', 'minor'] as Mode[]).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => onChange({ ...songKey, mode })}
                className={`h-9 rounded-lg text-sm font-bold ${mode === songKey.mode ? 'bg-control text-white' : 'bg-background'}`}
              >
                {mode === 'major' ? T.qualities.maj : T.qualities.min}
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  )
}
