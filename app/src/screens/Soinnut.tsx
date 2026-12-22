import { useState } from 'react'
import { ChevronLeft, ChevronRight, Delete, Info, Keyboard, Trash2, Undo2, Wand2 } from 'lucide-react'
import { Button } from '../components/ui/Button'
import { IconButton } from '../components/ui/IconButton'
import { SegmentedControl } from '../components/ui/SegmentedControl'
import { ChordName } from '../components/ui/ChordName'
import { BarZoom } from '../components/soinnut/BarZoom'
import { EditSheet } from '../components/soinnut/EditSheet'
import { ScreenHeader } from '../components/ui/ScreenHeader'
import { SongNav } from '../components/ui/SongNav'
import { KeyPanel } from '../components/soinnut/KeyPanel'
import { KeyboardGrid } from '../components/soinnut/KeyboardGrid'
import { ExtraKinds } from '../components/soinnut/ExtraKinds'
import { previewChord } from '../lib/audio/tapSounds'
import type { Chord, Quality } from '../lib/theory/chords'
import { QUALITIES, ROOT_COLORS, rootNames } from '../lib/theory/chords'
import { qualityInKey, tonicChordQuality } from '../lib/theory/key'
import type { Bar, PartId, Song } from '../lib/song/song'
import {
  applyKey,
  emptyBar,
  hasChords,
  homeChord,
  introFromEnd,
  keyOf,
  meterOf,
  PART_COLORS,
  PART_IDS,
  PART_LABELS,
  transpose,
  valiFromEnd,
  wholeBar,
} from '../lib/song/song'
import { useNavStore } from '../stores/navStore'
import { useCurrentSong, useSongStore } from '../stores/songStore'
import { T } from '../lib/texts/fi'

/** Sävelet, Soinnut, and Lisää: the chart kinds and the bass note, never a required step (Task 98). */
type Round = 'roots' | 'chords' | 'more'

/** How much one note fills and how far the cursor moves in round 1 (Task 44). */
type Step = 'bar' | 'half' | 'beat'


interface QuickFill {
  label: string
  make: (song: Song) => Bar[]
}

/** One-tap ways to fill the frame parts from what's already there. */
const QUICK_FILLS: Partial<Record<PartId, QuickFill[]>> = {
  intro: [
    { label: T.soinnut.fillIntro4, make: (s) => introFromEnd(s, 4) },
    { label: T.soinnut.fillIntro2, make: (s) => introFromEnd(s, 2) },
  ],
  vali: [{ label: T.soinnut.fillVali, make: valiFromEnd }],
  vali2: [{ label: T.soinnut.fillVali, make: valiFromEnd }],
  loppu: [{ label: T.soinnut.fillLoppu, make: homeChord }],
}

const STEP_LABELS: Record<Step, string> = { bar: T.soinnut.stepBar, half: '½', beat: T.soinnut.stepBeat }

/** Until the key is set in round 2, every chord follows the key found from the roots. */
function withAutoKey(song: Song): Song {
  if (song.key) return song
  const key = keyOf(song)
  return key ? { ...applyKey(song, key), key: undefined } : song
}

/** The chord sounding at the start of each bar, carried over from the bars before (per part). */
function carriedChords(bars: Bar[]): (Chord | undefined)[] {
  let sounding: Chord | undefined
  return bars.map((bar) => {
    const before = sounding
    for (const c of bar) if (c) sounding = c
    return before
  })
}

/** Where each chord starts in a part, in order: round 2 steps through these. */
function chordPositions(bars: Bar[]): { bar: number; slot: number }[] {
  return bars.flatMap((b, bar) => b.flatMap((c, slot) => (c ? [{ bar, slot }] : [])))
}

/**
 * Chords in two rounds. Round 1 (Sävelet): tap a bar (it opens big below), tap note names; a
 * note fills the whole bar, or one beat when a beat is picked. Round 2 (Soinnut): the key gives
 * every chord its kind; step through the chords and pick a kind.
 */
export function Soinnut() {
  const song = useCurrentSong()
  const updateSong = useSongStore((s) => s.updateSong)
  const undo = useSongStore((s) => s.undo)
  const canUndo = useSongStore((s) => s.past.length > 0)
  const go = useNavStore((s) => s.go)
  const sub = useNavStore((s) => s.sub)
  const openSub = useNavStore((s) => s.openSub)
  const [round, setRound] = useState<Round>('roots')
  const [part, setPart] = useState<PartId>('A')
  /** Selected bar; slot null = the whole bar. */
  const [cursor, setCursor] = useState<{ bar: number; slot: number | null }>(() => ({ bar: song?.parts.A.length ?? 0, slot: null }))
  /** Round 2: index into the part's chord positions. */
  const [sel, setSel] = useState(0)
  const [help, setHelp] = useState(false)
  const [step, setStep] = useState<Step>('bar')

  // The keyboard grid (Task 95): a mode of Soinnut with its own address, for laptops.
  if (sub === 'nappaimisto') return <KeyboardGrid />
  if (!song) return null
  const meter = meterOf(song)
  const bars = song.parts[part]
  const shown = round === 'roots' ? [...bars, emptyBar(meter)] : bars
  const carried = carriedChords(shown)
  // ½ only where half a bar is whole beats and not the beat itself: 4/4 (ux-patterns §4 Soinnut).
  const steps: Step[] = meter === 4 ? ['bar', 'half', 'beat'] : ['bar', 'beat']
  const stepNow: Step = steps.includes(step) ? step : 'bar'

  function save(next: Song) {
    updateSong(() => next)
  }

  function setBars(s: Song, nextBars: Bar[]): Song {
    return { ...s, parts: { ...s.parts, [part]: nextBars } }
  }

  const positions = chordPositions(bars)
  const selPos = positions[Math.min(sel, positions.length - 1)]
  const selChord = selPos ? bars[selPos.bar][selPos.slot] : null

  function choosePart(p: PartId) {
    setPart(p)
    setCursor({ bar: song ? song.parts[p].length : 0, slot: null })
    setSel(0)
  }

  /** Index of the chord sounding at a bar and beat: the last one that starts at or before it. */
  function chordIndexAt(bar: number, slot: number): number {
    let found = 0
    positions.forEach((p, i) => {
      if (p.bar < bar || (p.bar === bar && p.slot <= slot)) found = i
    })
    return found
  }

  function chooseRound(r: Round) {
    if (r === round) return
    setRound(r)
    // Keep the place: the same bar and chord in the other round.
    // Rounds 2 and 3 share the chord selection.
    if (r !== 'roots' && round === 'roots') setSel(chordIndexAt(Math.min(cursor.bar, Math.max(0, bars.length - 1)), cursor.slot ?? 0))
    else if (r === 'roots' && selPos) setCursor({ bar: selPos.bar, slot: selPos.slot > 0 ? selPos.slot : null })
    if (r === 'roots' || !song) return
    // Round 2 only shows parts that have chords: move off an empty one.
    if (!hasChords(song.parts[part])) {
      const filled = PART_IDS.find((p) => hasChords(song.parts[p]))
      if (filled) setPart(filled)
    }
    if (!song.key) {
      const key = keyOf(song)
      if (key) save(applyKey(song, key))
    }
  }

  function selectChord(index: number) {
    if (!positions.length) return
    const i = (index + positions.length) % positions.length
    setSel(i)
    const c = bars[positions[i].bar][positions[i].slot]
    if (c) previewChord(c)
  }

  function tapSlot(barIndex: number, slot: number) {
    if (round !== 'roots') {
      // The chord sounding at this beat: the last one that starts at or before it.
      let i = positions.length - 1
      while (i > 0 && (positions[i].bar > barIndex || (positions[i].bar === barIndex && positions[i].slot > slot))) i--
      selectChord(i)
      return
    }
    setCursor({ bar: barIndex, slot: null })
    const bar = shown[barIndex]
    const first = bar?.find((c) => c) ?? carried[barIndex]
    if (first) previewChord(first)
  }

  function tapBeat(slot: number) {
    setCursor({ bar: cursor.bar, slot: cursor.slot === slot ? null : slot })
    const sounding = shown[cursor.bar]?.slice(0, slot + 1).reduce<Chord | undefined>((c, x) => x ?? c, carried[cursor.bar])
    if (sounding) previewChord(sounding)
  }

  function setQuality(quality: Quality) {
    if (selChord) setChord({ ...selChord, quality })
  }

  /** Replaces the selected chord (round 2's kind, round 3's extra kind or bass note) and plays it. */
  function setChord(changed: Chord) {
    if (!song || !selPos || !selChord) return
    const nextBars = bars.map((b) => [...b])
    nextBars[selPos.bar][selPos.slot] = changed
    save(setBars(song, nextBars))
    previewChord(changed)
  }

  function tapRoot(root: number) {
    if (!song) return
    const nextBars = bars.map((b) => [...b])
    if (cursor.bar >= nextBars.length) nextBars.push(emptyBar(meter))
    // Once the key is set, a new chord takes its kind from that key right away.
    const chord: Chord = { root, quality: song.key ? qualityInKey(root, song.key) : 'maj' }
    const slot = cursor.slot ?? 0
    // Tahti: the whole bar, or the one picked beat. ½ / Isku: from the cursor's beat for that long.
    const len = stepNow === 'half' ? meter / 2 : stepNow === 'beat' ? 1 : cursor.slot === null ? meter : 1
    if (len === meter) nextBars[cursor.bar] = wholeBar(chord, meter)
    else for (let b = slot; b < Math.min(meter, slot + len); b++) nextBars[cursor.bar][b] = b === slot ? chord : null
    const next = withAutoKey(setBars(song, nextBars))
    save(next)
    const placed = next.parts[part][cursor.bar][slot]
    if (placed) previewChord(placed)
    const to = slot + len
    if (to < meter) setCursor({ bar: cursor.bar, slot: to })
    else setCursor({ bar: cursor.bar + 1, slot: stepNow === 'bar' ? null : 0 })
  }

  function clearSelected() {
    if (!song || cursor.bar >= bars.length) return
    const nextBars = bars.map((b) => [...b])
    if (cursor.slot !== null) nextBars[cursor.bar][cursor.slot] = null
    else nextBars[cursor.bar] = emptyBar(meter)
    save(withAutoKey(setBars(song, nextBars)))
  }

  function removeBar() {
    if (!song || cursor.bar >= bars.length) return
    save(withAutoKey(setBars(song, bars.filter((_, i) => i !== cursor.bar))))
    setCursor({ bar: cursor.bar, slot: null })
  }

  function quickFill(fill: QuickFill) {
    if (!song) return
    const made = fill.make(song)
    if (!made.length) return
    save(setBars(song, made))
    setCursor({ bar: made.length, slot: null })
    const first = made[0].find((c) => c)
    if (first) previewChord(first)
  }

  /** Moves the whole song and plays the new home chord, so the child hears where it went. */
  function transposeSong(steps: number) {
    if (!song) return
    const moved = transpose(song, steps)
    save(moved)
    const key = keyOf(moved)
    if (key) previewChord({ root: key.tonic, quality: tonicChordQuality(key) })
  }

  const fills = QUICK_FILLS[part]
  const songKey = keyOf(song)

  return (
    <div className={`mx-auto min-h-dvh max-w-md ${round === 'chords' ? 'pb-64' : 'pb-[19rem]'}`}>
      <ScreenHeader title={song.name} onBack={() => go('laulut')} />

      {/* One compact row: rounds + help */}
      <div className="flex gap-1.5 px-3 pb-1.5">
        <SegmentedControl<Round>
          label={T.nav.chords}
          className="flex-1"
          value={round}
          onChange={chooseRound}
          options={[
            { value: 'roots', label: T.soinnut.roundRoots },
            { value: 'chords', label: T.soinnut.roundChords },
            { value: 'more', label: T.soinnut.roundMore },
          ]}
        />
        <IconButton icon={Info} label={T.nav.help} pressed={help} onClick={() => setHelp(!help)} />
        {/* Wide screens only: the phone keeps the tap flow (ux-patterns § the keyboard grid). */}
        <div className="hidden md:block">
          <IconButton icon={Keyboard} label={T.nappaimisto.open} onClick={() => openSub('nappaimisto')} />
        </div>
      </div>

      <div className="flex gap-1 overflow-x-auto px-3 py-1">
        {PART_IDS.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => choosePart(p)}
            className={`relative h-9 shrink-0 rounded-lg px-2.5 text-base font-bold whitespace-nowrap before:absolute before:-inset-y-1 before:inset-x-0 before:content-[''] ${
              p === part ? PART_COLORS[p] : 'bg-surface text-ink'
            }`}
          >
            {PART_LABELS[p]}
            <span className="ml-1 text-xs opacity-70">{song.parts[p].length || ''}</span>
          </button>
        ))}
      </div>

      {help && (
        <p className="mx-3 mb-2 rounded-xl bg-surface p-2 text-sm leading-snug text-ink-muted">
          {round === 'roots' ? (
            <>
              {T.soinnut.rootsHint} {T.soinnut.slotHint}
            </>
          ) : round === 'chords' ? (
            T.soinnut.chordsHint
          ) : (
            T.soinnut.moreHint
          )}
        </p>
      )}

      {songKey && (
        <KeyPanel songKey={songKey} guessed={!song.key} onChange={(k) => save(applyKey(song, k))} onTranspose={transposeSong} />
      )}

      {round !== 'roots' && !selChord && (
        <section className="mx-3 mb-2 flex items-center gap-2 rounded-xl bg-surface p-2">
          <p className="flex-1 text-sm leading-snug text-ink-muted">{T.soinnut.emptyPart}</p>
          <Button onClick={() => chooseRound('roots')} className="shrink-0">
            {T.soinnut.toRoots}
          </Button>
        </section>
      )}

      <section className="mx-1 rounded-xl bg-surface p-1">
        <EditSheet
          bars={shown}
          carried={carried}
          selectedBar={round === 'roots' ? cursor.bar : (selPos?.bar ?? null)}
          selectedSlot={round === 'roots' ? cursor.slot : (selPos?.slot ?? null)}
          onTapSlot={tapSlot}
          songKey={songKey}
        />
      </section>

      {round === 'roots' && fills && !hasChords(bars) && (
        <section className="flex flex-wrap gap-1.5 px-3 pt-2">
          {fills.map((fill) => (
            <Button key={fill.label} icon={Wand2} onClick={() => quickFill(fill)}>
              {fill.label}
            </Button>
          ))}
        </section>
      )}

      {round === 'roots' && (
        <section className="fixed inset-x-0 bottom-[calc(3.5rem+env(safe-area-inset-bottom))] z-10 border-t border-ink/10 bg-background/95 backdrop-blur">
          <div className="mx-auto flex max-w-md flex-col gap-1 p-2">
            <SegmentedControl<Step>
              label={T.soinnut.step}
              value={stepNow}
              onChange={setStep}
              options={steps.map((st) => ({ value: st, label: STEP_LABELS[st] }))}
            />
            <BarZoom bar={shown[cursor.bar] ?? emptyBar(meter)} carried={carried[cursor.bar]} slot={cursor.slot} onTapBeat={tapBeat} songKey={songKey}>
              <IconButton icon={Undo2} label={T.soinnut.undo} disabled={!canUndo} onClick={undo} />
              <IconButton icon={Delete} label={T.soinnut.clear} disabled={cursor.bar >= bars.length} onClick={clearSelected} />
              <IconButton icon={Trash2} label={T.soinnut.removeBar} disabled={cursor.bar >= bars.length} onClick={removeBar} />
            </BarZoom>
            <div className="grid grid-cols-6 gap-1">
              {rootNames(songKey).map((name, root) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => tapRoot(root)}
                  className={`font-chord h-11 rounded-lg text-xl font-bold ${ROOT_COLORS[root]}`}
                >
                  {name}
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {round !== 'roots' && selChord && (
        <section className="fixed inset-x-0 bottom-[calc(3.5rem+env(safe-area-inset-bottom))] z-10 border-t border-ink/10 bg-background/95 backdrop-blur">
          <div className="mx-auto flex max-w-md flex-col gap-1 p-2">
            <div className="flex items-center gap-1">
              <IconButton icon={ChevronLeft} label={T.soinnut.prevChord} onClick={() => selectChord(sel - 1)} className="w-14" />
              <div className="font-chord flex-1 text-center text-3xl font-semibold whitespace-nowrap"><ChordName chord={selChord} songKey={songKey} /></div>
              <IconButton icon={ChevronRight} label={T.soinnut.nextChord} onClick={() => selectChord(sel + 1)} className="w-14" />
            </div>
            {round === 'more' && <ExtraKinds chord={selChord} songKey={songKey} onChange={setChord} />}
            {round === 'chords' && <div className="grid grid-cols-4 gap-1">
              {QUALITIES.map((q) => (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setQuality(q.id)}
                  className={`h-11 rounded-lg text-base font-bold whitespace-nowrap ${q.id === selChord.quality ? 'bg-primary text-white' : 'bg-primary/10'}`}
                >
                  {q.label}
                </button>
              ))}
            </div>}
          </div>
        </section>
      )}

      <SongNav />
    </div>
  )
}
