import type { Chord } from '../../lib/theory/chords'
import type { Key } from '../../lib/theory/key'
import type { BarFit, SymbolText } from '../../lib/sheet/fitBar'
import { splitSymbol } from '../../lib/sheet/fitBar'
import { chordSymbol, rootName } from '../../lib/theory/chords'

/** A chord's name in the parts the sheet draws: the root, m, the raised 7, the bass note. */
export function symbolText(chord: Chord, songKey: Key | null): SymbolText {
  return splitSymbol(chordSymbol(chord, songKey), rootName(chord.root, songKey))
}

interface ChordSymbolProps {
  text: SymbolText
  /** Its bar's size and letter width (lib/sheet/fitBar.ts). */
  fit: BarFit
}

/**
 * A chord on the sheet ("Am", "G7"): what follows the root is smaller, m on the line and
 * 7, maj7 raised; in a very full bar the kind is under the root (docs/design/chord-symbols.md).
 */
export function ChordSymbol({ text, fit }: ChordSymbolProps) {
  return (
    <span
      className={`font-chord text-[length:var(--size)] font-semibold whitespace-nowrap text-ink [font-stretch:var(--stretch)] ${fit.stacked ? 'leading-[1.05]' : 'leading-none'}`}
      style={{ '--size': `${fit.size}px`, '--kind': `${fit.kindSize}px`, '--stretch': `${fit.stretch}%` } as React.CSSProperties}
    >
      {text.root}
      {(text.kind || text.raised || text.bass) && (
        <span className={`text-[length:var(--kind)] ${fit.stacked ? 'block' : ''}`}>
          {text.kind}
          {text.raised && <span className={fit.stacked ? '' : 'relative -top-[0.35em]'}>{text.raised}</span>}
          {text.bass}
        </span>
      )}
    </span>
  )
}
