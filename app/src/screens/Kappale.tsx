import { useState } from 'react'
import { Copy, Dices, Play, Share2, Trash2 } from 'lucide-react'
import { Button } from '../components/ui/Button'
import { IconButton } from '../components/ui/IconButton'
import { ScreenHeader } from '../components/ui/ScreenHeader'
import { SongNav } from '../components/ui/SongNav'
import { PAD_LIT, PAD_SELECTED } from '../components/ui/sheetLook'
import type { DragSource } from '../components/kappale/useFormDrag'
import { useFormDrag } from '../components/kappale/useFormDrag'
import { play } from '../lib/audio/player'
import { deliverSongs } from '../lib/songFile/deliver'
import { worthSaving } from '../lib/songFile/write'
import type { FormEdit } from '../lib/song/form'
import { copyBlock, insertBlock, insertBlockAt, minutes, moveBlockTo, removeBlock, songLength } from '../lib/song/form'
import { sillyName } from '../lib/song/sillyNames'
import type { PartId } from '../lib/song/song'
import { hasChords, PART_COLORS, PART_LABELS } from '../lib/song/song'
import { useNavStore } from '../stores/navStore'
import { useCurrentSong, useSongStore } from '../stores/songStore'
import { fill, T } from '../lib/texts/fi'

const ADDABLE: PartId[] = ['intro', 'A', 'B', 'C', 'D', 'vali', 'vali2', 'loppu']
const COLUMNS = 4

/** The insertion bar in the gap before a pad, or after the last one (ux-patterns §4 Kappale). */
const BAR_BEFORE = "before:absolute before:inset-y-1 before:-left-[6px] before:w-1 before:rounded-full before:bg-white before:shadow-[0_0_8px_rgba(255,255,255,0.9)] before:content-['']"
const BAR_AFTER = "after:absolute after:inset-y-1 after:-right-[6px] after:w-1 after:rounded-full after:bg-white after:shadow-[0_0_8px_rgba(255,255,255,0.9)] after:content-['']"
/** Pads start their glow out of step, so the grid shimmers instead of blinking together. */
const GLOW_DELAYS = ['', '[animation-delay:-0.8s]', '[animation-delay:-1.6s]', '[animation-delay:-2.4s]', '[animation-delay:-1.2s]', '[animation-delay:-2s]']
/** The selected pad glows white. */

/**
 * The song as a whole: its structure as a grid of equal squares, edited by tap and by drag and
 * drop, and its name (ux-patterns §4 Kappale).
 */
export function Kappale() {
  const song = useCurrentSong()
  const updateSong = useSongStore((s) => s.updateSong)
  const go = useNavStore((s) => s.go)
  // A song opens with its last block selected, so additions go to the end.
  const [selected, setSelected] = useState<number | null>(() => (song?.form.length ? song.form.length - 1 : null))
  const { areaRef, ghostRef, drag, bind } = useFormDrag(drop)

  function apply({ form, selected: next }: FormEdit) {
    updateSong((s) => ({ ...s, form }))
    setSelected(next)
  }

  function drop(source: DragSource, gap: number) {
    if (!song) return
    apply(source.kind === 'block' ? moveBlockTo(song.form, source.index, gap) : insertBlockAt(song.form, gap, source.part))
  }

  if (!song) return null

  const setName = (name: string) => updateSong((s) => ({ ...s, name }), false)
  const sel = selected !== null && selected < song.form.length ? selected : null
  const none = sel === null
  const { bars, seconds } = songLength(song)
  // Parts in the form with no chords: their pads are dim, and a quiet line says why.
  const skipped = [...new Set(song.form)].filter((p) => !hasChords(song.parts[p])).map((p) => PART_LABELS[p])
  const skippedNames = skipped.length > 1 ? `${skipped.slice(0, -1).join(', ')} ${T.kappale.and} ${skipped[skipped.length - 1]}` : skipped[0]
  const count = song.form.length
  // Empty slots fill the last row, so every row is whole; an empty form shows one row of them.
  const slots = count === 0 ? COLUMNS : (COLUMNS - (count % COLUMNS)) % COLUMNS
  const gap = drag?.gap ?? null
  const dragged = drag?.source.kind === 'block' ? drag.source.index : null
  const ghostPart = drag ? (drag.source.kind === 'block' ? song.form[drag.source.index] : drag.source.part) : null

  function playFrom(index: number) {
    if (!song) return
    void play(song, index)
    go('soitto')
  }

  return (
    <div className="mx-auto min-h-dvh max-w-md pb-28">
      <ScreenHeader
        title={T.kappale.title}
        onBack={() => go('laulut')}
        action={<IconButton icon={Share2} label={T.tiedosto.share} disabled={!worthSaving(song)} onClick={() => void deliverSongs([song], song.name)} />}
      />

      <section className="mb-3 flex gap-2 px-3">
        <input
          id="song-name"
          aria-label={T.kappale.nameLabel}
          value={song.name}
          onChange={(e) => setName(e.target.value)}
          className="font-display-fun h-11 min-w-0 flex-1 rounded-xl border-2 border-primary/30 bg-surface px-3 text-xl font-bold focus:border-primary focus:outline-none"
        />
        <IconButton icon={Dices} label={T.kappale.newName} onClick={() => setName(sillyName(song.name))} />
      </section>


      <section className="px-3" aria-label={T.kappale.form}>
        <div ref={areaRef} className="grid grid-cols-4 gap-2 rounded-2xl bg-slate-900 p-2.5 shadow-inner">
          {song.form.map((p, i) => {
            const empty = !hasChords(song.parts[p])
            return (
              <div key={i} className="relative">
                {/* The glow behind a pad that has chords: a blurred copy of its colour, breathing. */}
                {!empty && i !== dragged && (
                  <span
                    aria-hidden
                    className={`pointer-events-none absolute inset-0 rounded-lg blur-md animate-pad-glow motion-reduce:animate-none motion-reduce:opacity-60 ${PART_COLORS[p]} ${GLOW_DELAYS[i % GLOW_DELAYS.length]}`}
                  />
                )}
                <button
                  type="button"
                  data-block
                  aria-pressed={i === sel}
                  {...bind({ kind: 'block', index: i }, () => setSelected(i === sel ? null : i))}
                  className={`relative flex aspect-square w-full touch-none flex-col items-center justify-center rounded-lg font-bold select-none ${PART_COLORS[p]} ${
                    i === sel ? PAD_SELECTED : PAD_LIT
                  } ${empty || i === dragged ? 'opacity-35' : ''} ${gap === i ? BAR_BEFORE : ''} ${gap === count && i === count - 1 ? BAR_AFTER : ''}`}
                >
                  <span className="text-xl leading-tight">{PART_LABELS[p]}</span>
                  <span className="font-mono text-xs leading-tight opacity-80">{song.parts[p].length}</span>
                </button>
              </div>
            )
          })}
          {Array.from({ length: slots }, (_, i) => (
            <div
              key={`slot-${i}`}
              aria-hidden
              className={`relative aspect-square rounded-lg border border-white/10 bg-white/5 ${count === 0 && i === 0 && gap === 0 ? BAR_BEFORE : ''}`}
            />
          ))}
        </div>
        <p className="mt-2 px-1 text-sm text-ink-muted">{fill(T.kappale.length, { bars, time: minutes(seconds) })}</p>

        <div className="mt-2 grid grid-cols-3 gap-2">
          <Button icon={Copy} disabled={none} onClick={() => sel !== null && apply(copyBlock(song.form, sel))} className="px-2">
            {T.kappale.copy}
          </Button>
          <Button icon={Trash2} disabled={none} onClick={() => sel !== null && apply(removeBlock(song.form, sel))} className="px-2">
            {T.kappale.remove}
          </Button>
          <Button icon={Play} disabled={none} onClick={() => sel !== null && playFrom(sel)} className="px-2">
            {T.kappale.playFrom}
          </Button>
        </div>

        <div className="mt-3 grid grid-cols-4 gap-2">
          {ADDABLE.map((p) => (
            <button
              key={p}
              type="button"
              {...bind({ kind: 'new', part: p }, () => apply(insertBlock(song.form, sel, p)))}
              className={`h-11 touch-none rounded-lg text-sm font-bold whitespace-nowrap select-none active:translate-y-px ${PART_COLORS[p]}`}
            >
              +{PART_LABELS[p]}
            </button>
          ))}
        </div>
        {skipped.length > 0 && (
          <p className="mt-3 px-1 text-sm leading-snug text-ink-muted">
            {fill(skipped.length > 1 ? T.kappale.skippedMany : T.kappale.skippedOne, { parts: skippedNames })}
          </p>
        )}
      </section>

      {/* The square that follows the finger while dragging; moved by useFormDrag. */}
      <div ref={ghostRef} aria-hidden className={`pointer-events-none fixed top-0 left-0 z-50 ${ghostPart ? '' : 'hidden'}`}>
        {ghostPart && (
          <div
            className={`flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-lg text-lg font-bold ring-2 ring-white shadow-[0_0_18px_rgba(0,0,0,0.5)] ${PART_COLORS[ghostPart]}`}
          >
            {PART_LABELS[ghostPart]}
          </div>
        )}
      </div>

      <SongNav />
    </div>
  )
}
