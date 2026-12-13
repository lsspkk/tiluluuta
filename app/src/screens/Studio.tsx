import { useEffect, useMemo, useRef, useState } from 'react'
import { Check, Dices, Download, Upload } from 'lucide-react'
import { Button } from '../components/ui/Button'
import { ScreenHeader } from '../components/ui/ScreenHeader'
import { SegmentedControl } from '../components/ui/SegmentedControl'
import { Chip } from '../components/paja/Chip'
import { ChangeList } from '../components/studio/ChangeList'
import { PatternList } from '../components/studio/PatternList'
import { LaneVolume } from '../components/studio/LaneVolume'
import { RoundCard } from '../components/studio/RoundCard'
import { loopPatterns } from '../lib/audio/patternLoop'
import { stop } from '../lib/audio/player'
import type { Choice, PartWork } from '../lib/studio/bands'
import { candidateOf, clearChange, editId, NO_WORK, partEdits, partKey, removePattern, roll, ROLL, saveChange, savePattern, setPatternWeight, shareOfPattern, toggleStep } from '../lib/studio/bands'
import { fromFile, mergeFile, toFile } from '../lib/studio/file'
import type { Slot } from '../lib/studio/generate'
import { CHANGES, slotsOf } from '../lib/studio/generate'
import { FUN_STYLES } from '../lib/styles/fun'
import type { LaneRef, PartName } from '../lib/styles/funEdits'
import { lanesOf } from '../lib/styles/funEdits'
import { laneLabel } from '../lib/styles/laneLabel'
import { STEP_VIEWS } from '../lib/styles/moves'
import type { Step } from '../lib/styles/pick'
import { editedFunStyle } from '../lib/styles/styles'
import { T, fill } from '../lib/texts/fi'
import { useNavStore } from '../stores/navStore'
import { useStudioStore } from '../stores/studioStore'
import { useWorkbenchStore } from '../stores/workbenchStore'

const PARTS: { value: PartName; label: string }[] = [
  { value: 'intro', label: T.parts.intro },
  { value: 'verse', label: 'A' },
  { value: 'chorus', label: 'B' },
  { value: 'c', label: 'C' },
  { value: 'd', label: 'D' },
]
const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H']

/** What the middle builds: a band pattern (new or one being edited), or one chord change's pattern. */
type Mode = { kind: 'band'; editing: string | null } | { kind: 'change'; step: Step }
type Playing = { lane: string; id: string; solo: boolean } | { pattern: string } | null

function download(name: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }))
  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  URL.revokeObjectURL(url)
}

/**
 * The style studio (Task 86, ux-patterns §4 Tyylistudio): per part, build band patterns (one way
 * for every instrument) and set how often each plays; optionally a pattern for one chord change.
 * Every change goes into this device's styles at once.
 */
export function Studio() {
  const go = useNavStore((s) => s.go)
  const { styleId, part, work: allWork, choose, setWork, setAllWork } = useStudioStore()
  const { edits, setLaneEdit, setEdits } = useWorkbenchStore()

  const base = FUN_STYLES.find((s) => s.id === styleId) ?? FUN_STYLES[0]
  const style = editedFunStyle(base, edits)
  const parts = PARTS.filter((p) => style.parts[p.value])
  // Slots come from the style as this device plays it; they change only with the style and part.
  const slots = useMemo(() => slotsOf(style, part), [styleId, part, edits])
  const key = partKey(styleId, part)
  const work = allWork[key] ?? NO_WORK

  const [mode, setMode] = useState<Mode>({ kind: 'band', editing: null })
  const [selection, setSelection] = useState<Choice>({})
  const [shown, setShown] = useState<Record<string, string[]>>({})
  const [counts, setCounts] = useState<Record<string, Record<string, number>>>({})
  const [playing, setPlaying] = useState<Playing>(null)
  const [seed, setSeed] = useState(() => Date.now() % 100000)
  const [note, setNote] = useState<string | null>(null)

  const visible = slots.filter((s) => (mode.kind === 'band' ? s.kind === 'groove' : s.kind === 'change' && s.step === mode.step))
  const grooves = slots.filter((s) => s.kind === 'groove')
  const modeKey = mode.kind === 'band' ? `band:${mode.editing}` : `change:${mode.step}`

  /** New cards for one instrument: those not shown yet first; `keep` (the chosen one) stays or comes first. */
  const deal = (slot: Slot, fresh: boolean, keep: string[]) => {
    const before = fresh ? {} : (counts[slot.lane.key] ?? {})
    const ids = slot.candidates.map((c) => c.id)
    const at = seed + slot.lane.key.length
    // The style's own card is always first and stays, to compare every other card with it.
    const own = slot.candidates.find((c) => c.group === 'own')?.id
    const kept = own ? [own, ...keep.filter((id) => id !== own)] : keep
    // A fresh table: the kept cards first, then new ones; a roll: the others replaced.
    const next = fresh
      ? [...kept, ...roll(ids.filter((id) => !kept.includes(id)), {}, [], at)].slice(0, ROLL)
      : roll(ids, before, shown[slot.lane.key] ?? [], at, kept)
    setSeed((s) => s + 1)
    setShown((sh) => ({ ...sh, [slot.lane.key]: next }))
    setCounts((c) => ({ ...c, [slot.lane.key]: { ...before, ...Object.fromEntries(next.map((id) => [id, (before[id] ?? 0) + 1])) } }))
  }

  /** Opens a selection in the middle. */
  const open = (m: Mode, choice: Choice) => {
    stop()
    setPlaying(null)
    setMode(m)
    setSelection(choice)
  }
  // A fresh selection when the style or part changes.
  useEffect(() => open({ kind: 'band', editing: null }, {}), [styleId, part])
  // New cards for every instrument shown whenever what is built changes, its chosen ones first.
  useEffect(() => {
    setShown({})
    setCounts({})
    for (const s of visible) deal(s, true, selection[s.lane.key] ? [selection[s.lane.key]] : [])
  }, [modeKey, styleId, part])

  // Space stops; leaving the studio stops. Space is taken before a focused button or slider gets
  // it: the browser clicks a focused button when Space is released, which played the card again.
  useEffect(() => {
    const typing = (t: EventTarget | null) => t instanceof HTMLTextAreaElement || (t instanceof HTMLInputElement && t.type !== 'range' && t.type !== 'file')
    const onDown = (e: KeyboardEvent) => {
      if (e.code !== 'Space' || typing(e.target)) return
      e.preventDefault()
      e.stopPropagation()
      stop()
      setPlaying(null)
    }
    const onUp = (e: KeyboardEvent) => {
      if (e.code !== 'Space' || typing(e.target)) return
      e.preventDefault()
      e.stopPropagation()
    }
    window.addEventListener('keydown', onDown, true)
    window.addEventListener('keyup', onUp, true)
    return () => {
      window.removeEventListener('keydown', onDown, true)
      window.removeEventListener('keyup', onUp, true)
      stop()
    }
  }, [])

  /** The lane as this device plays it, with the candidate added (the generator's are not in it yet). */
  const laneWith = (slot: Slot, id: string): LaneRef => {
    const now = lanesOf(style.parts[part]).find((l) => l.key === slot.lane.key) ?? slot.lane
    const c = candidateOf(slot, id)
    if (!c?.pattern) return now
    return { ...now, lane: { ...now.lane, alts: [...(now.lane.alts ?? []).filter((a) => a.id !== c.id), c.pattern] } }
  }
  const loopChoice = (list: Slot[], choice: Choice, focus: Slot, solo: boolean, step?: Step) => {
    const lanes = list.map((s) => {
      const pid = choice[s.lane.key] ?? 'bar0'
      return { ref: laneWith(s, pid), patternId: pid }
    })
    void loopPatterns(style, part, lanes, laneWith(focus, choice[focus.lane.key] ?? 'bar0'), solo ? 'solo' : 'all', step)
  }

  /** A card with the rest of the selection (each instrument on its chosen card, else its own). */
  const playCard = (slot: Slot, id: string, solo: boolean) => {
    if (playing && 'lane' in playing && playing.lane === slot.lane.key && playing.id === id && playing.solo === solo) {
      stop()
      setPlaying(null)
      return
    }
    loopChoice(visible, { ...selection, [slot.lane.key]: id }, slot, solo, mode.kind === 'change' ? mode.step : undefined)
    setPlaying({ lane: slot.lane.key, id, solo })
  }
  const playPattern = (id: string) => {
    const p = work.patterns.find((x) => x.id === id)
    if (!p || !grooves.length) return
    if (playing && 'pattern' in playing && playing.pattern === id) {
      stop()
      setPlaying(null)
      return
    }
    loopChoice(grooves, p.lanes, grooves[0], false)
    setPlaying({ pattern: id })
  }

  /** An instrument's volume in this part (dB), saved at once; a playing loop restarts with it. */
  const regain = useRef(false)
  const setGain = (ref: LaneRef, gain: number) => {
    const now = edits[styleId]?.[part]?.[ref.key] ?? {}
    const { gain: _old, ...rest } = now
    regain.current = true
    setLaneEdit(styleId, part, ref.key, gain ? { ...rest, gain } : rest)
  }
  useEffect(() => {
    if (!regain.current) return
    regain.current = false
    if (playing && 'lane' in playing) {
      const slot = visible.find((s) => s.lane.key === playing.lane)
      if (slot) loopChoice(visible, { ...selection, [slot.lane.key]: playing.id }, slot, playing.solo, mode.kind === 'change' ? mode.step : undefined)
    } else if (playing && 'pattern' in playing) {
      const p = work.patterns.find((x) => x.id === playing.pattern)
      if (p && grooves.length) loopChoice(grooves, p.lanes, grooves[0], false)
    }
  }, [edits])

  /**
   * A tap on a drum card's strip: the card becomes its edited version (same place, chosen), and a
   * loop playing it goes on with the change.
   */
  const editCard = (slot: Slot, id: string, k: number) => {
    const c = candidateOf(slot, id)
    if (!c) return
    const next = editId(toggleStep(c.steps, k, slot.lane.lane, slot.lane.kind), c.pattern?.lead)
    const lane = slot.lane.key
    // The style's own card stays: its edit comes next to it, in place of the last card not chosen.
    const isOwn = c.group === 'own'
    setShown((sh) => {
      const table = sh[lane] ?? []
      if (!isOwn) return { ...sh, [lane]: table.map((x) => (x === id ? next : x)).filter((x, i, all) => all.indexOf(x) === i) }
      if (table.includes(next)) return sh
      const drop = [...table].reverse().find((x) => x !== id && x !== selection[lane] && !candidateOf(slot, x)?.group.startsWith('own'))
      const rest = table.filter((x) => x !== id && x !== drop)
      return { ...sh, [lane]: [id, next, ...rest].slice(0, ROLL) }
    })
    const chosen = { ...selection, [lane]: next }
    setSelection(chosen)
    if (playing && 'lane' in playing && playing.lane === lane && playing.id === id) {
      loopChoice(visible, chosen, slot, playing.solo, mode.kind === 'change' ? mode.step : undefined)
      setPlaying({ ...playing, id: next })
    }
  }

  /** Saves the part's work and puts it into the styles on this device at once. */
  const commit = (w: PartWork) => {
    setWork(key, w)
    for (const [lane, edit] of Object.entries(partEdits(editedFunStyle(base), style, part, slots, w))) setLaneEdit(styleId, part, lane, edit)
  }
  const save = () => {
    if (mode.kind === 'band') commit(savePattern(work, selection, mode.editing))
    else commit(saveChange(work, mode.step, selection))
    open({ kind: 'band', editing: null }, {})
  }

  const exportFile = () => download('tiluluuta-styles.json', toFile(allWork, edits))
  const importFile = async (file: File | undefined) => {
    if (!file) return
    const f = fromFile(await file.text())
    if (!f) {
      setNote(T.studio.importBad)
      return
    }
    const merged = mergeFile(allWork, edits, f)
    setAllWork(merged.work)
    setEdits(merged.edits)
    setNote(T.studio.imported)
  }

  const allLanes = lanesOf(style.parts[part])
  const editingPattern = mode.kind === 'band' && mode.editing ? work.patterns.find((p) => p.id === mode.editing) : undefined
  const title =
    mode.kind === 'change'
      ? (STEP_VIEWS.find((v) => v.step === mode.step)?.label ?? mode.step)
      : editingPattern
        ? fill(T.studio.patternName, { n: editingPattern.n })
        : T.studio.newPattern
  // While building band patterns every instrument of the part has its row (volume), also one
  // with no cards yet; a chord-change pattern shows only those with cards for the change.
  const rows: { ref: LaneRef; slot?: Slot }[] =
    mode.kind === 'band' ? allLanes.map((ref) => ({ ref, slot: visible.find((v) => v.lane.key === ref.key) })) : visible.map((v) => ({ ref: v.lane, slot: v }))
  const changeSteps = CHANGES.filter((step) => slots.some((s) => s.kind === 'change' && s.step === step))

  return (
    <div className="mx-auto min-h-dvh max-w-screen-2xl pb-6">
      <ScreenHeader title={T.studio.title} onBack={() => go('laulut')} />
      <div className="px-3 pb-3">
        <SegmentedControl
          label={T.studio.styleLabel}
          options={FUN_STYLES.map((s) => ({ value: s.id, label: T.styles[s.id] }))}
          value={styleId}
          onChange={(v) => choose({ styleId: v, part: 'verse' })}
        />
      </div>
      <div className="grid gap-4 px-3 lg:grid-cols-[20rem_1fr_20rem]">
        <aside className="flex flex-col gap-3">
          <ol className="list-decimal pl-5 text-sm text-ink-muted">
            <li>{T.studio.how1}</li>
            <li>{T.studio.how2}</li>
            <li>{T.studio.how3}</li>
          </ol>
          <div role="group" aria-label={T.studio.partLabel} className="flex flex-wrap gap-1.5">
            {parts.map((p) => (
              <Chip key={p.value} active={p.value === part} onClick={() => choose({ part: p.value })}>
                {p.label}
              </Chip>
            ))}
          </div>
          <h2 className="text-lg font-bold">{T.studio.patterns}</h2>
          <PatternList
            patterns={work.patterns}
            editing={mode.kind === 'band' ? mode.editing : null}
            playing={playing && 'pattern' in playing ? playing.pattern : null}
            shareOf={(id) => shareOfPattern(work, id)}
            onPlay={playPattern}
            onEdit={(id) => open({ kind: 'band', editing: id }, work.patterns.find((p) => p.id === id)?.lanes ?? {})}
            onDelete={(id) => {
              commit(removePattern(work, id))
              if (mode.kind === 'band' && mode.editing === id) open({ kind: 'band', editing: null }, {})
            }}
            onWeight={(id, w) => commit(setPatternWeight(work, id, w))}
          />
          <div className="flex flex-wrap items-center gap-2 border-t border-ink/10 pt-3">
            <Button variant="tonal" icon={Download} onClick={exportFile}>
              {T.studio.exportFile}
            </Button>
            <label className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl bg-primary/10 px-4 text-base font-bold text-ink active:translate-y-px">
              <Upload size={20} aria-hidden />
              {T.studio.importFile}
              <input type="file" accept="application/json,.json" className="sr-only" onChange={(e) => void importFile(e.target.files?.[0])} />
            </label>
            {note && <span className="text-sm text-ink-muted">{note}</span>}
          </div>
        </aside>

        <section className="flex min-w-0 flex-col gap-6">
          <h2 className="text-lg font-bold">{title}</h2>
          {!visible.length && <p className="text-ink-muted">{T.studio.empty}</p>}
          {rows.map(({ ref, slot }) => (
            <div key={ref.key} className="flex flex-col gap-2 rounded-2xl bg-ink/[0.06] p-3">
              <div className="flex h-7 items-center gap-4">
                <h3 className="text-base font-bold">{laneLabel(ref, allLanes)}</h3>
                {mode.kind === 'band' && <LaneVolume label={laneLabel(ref, allLanes)} gain={ref.lane.gain ?? 0} onChange={(g) => setGain(ref, g)} />}
                {slot && slot.candidates.length > ROLL && (
                  <button
                    type="button"
                    aria-label={T.studio.roll}
                    onClick={() => deal(slot, false, selection[slot.lane.key] ? [selection[slot.lane.key]] : [])}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-primary active:translate-y-px"
                  >
                    <Dices size={16} aria-hidden />
                  </button>
                )}
              </div>
              {!slot && <p className="text-sm text-ink-muted">{T.studio.noCards}</p>}
              {slot && (
              <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
                {(shown[slot.lane.key] ?? []).map((id, i) => {
                  const c = candidateOf(slot, id)
                  const on = playing && 'lane' in playing && playing.lane === slot.lane.key && playing.id === id
                  return c ? (
                    <RoundCard
                      key={id}
                      letter={LETTERS[i]}
                      candidate={c}
                      playing={on ? (playing.solo ? 'solo' : 'band') : null}
                      chosen={selection[slot.lane.key] === id}
                      onPlay={(solo) => playCard(slot, id, solo)}
                      onToggle={(k) => editCard(slot, id, k)}
                      onChoose={() =>
                        setSelection((sel) => {
                          if (sel[slot.lane.key] !== id) return { ...sel, [slot.lane.key]: id }
                          const { [slot.lane.key]: _gone, ...rest } = sel
                          return rest
                        })
                      }
                    />
                  ) : null
                })}
              </div>
              )}
            </div>
          ))}
          {visible.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <Button icon={Check} onClick={save} disabled={!Object.keys(selection).length}>
                {mode.kind === 'change' ? T.studio.saveChange : T.studio.save}
              </Button>
              {(mode.kind === 'change' || mode.editing) && (
                <Button variant="tonal" onClick={() => open({ kind: 'band', editing: null }, {})}>
                  {T.studio.cancel}
                </Button>
              )}
              <span className="text-xs text-ink-muted">{T.studio.keys}</span>
            </div>
          )}
        </section>

        <aside className="flex flex-col gap-3">
          <h2 className="text-lg font-bold">{T.studio.changes}</h2>
          <p className="text-sm text-ink-muted">{T.studio.changesInfo}</p>
          <ChangeList
            steps={changeSteps}
            set={(step) => !!work.changes[step]}
            editing={mode.kind === 'change' ? mode.step : null}
            onDefine={(step) => open({ kind: 'change', step }, work.changes[step] ?? {})}
            onClear={(step) => {
              commit(clearChange(work, step))
              if (mode.kind === 'change' && mode.step === step) open({ kind: 'band', editing: null }, {})
            }}
          />
        </aside>
      </div>
    </div>
  )
}
