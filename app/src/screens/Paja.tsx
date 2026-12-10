import { useEffect, useState, useSyncExternalStore } from 'react'
import { CopyPlus, Download, RotateCcw } from 'lucide-react'
import { Button } from '../components/ui/Button'
import { ScreenHeader } from '../components/ui/ScreenHeader'
import { SegmentedControl } from '../components/ui/SegmentedControl'
import { Chip } from '../components/paja/Chip'
import { MaskChips } from '../components/paja/MaskChips'
import { PatternCard } from '../components/paja/PatternCard'
import { StepGrid } from '../components/paja/StepGrid'
import { getPlayback, stop, subscribe } from '../lib/audio/player'
import { loopPattern } from '../lib/audio/patternLoop'
import { FUN_STYLES } from '../lib/styles/fun'
import type { Lane, LanePattern } from '../lib/styles/fun'
import type { LaneEdit, PartName } from '../lib/styles/funEdits'
import { laneLabel } from '../lib/styles/laneLabel'
import { lanesOf, patternsOf } from '../lib/styles/funEdits'
import { editedFunStyle, exportFunEdits } from '../lib/styles/styles'
import { T, fill } from '../lib/texts/fi'
import { useNavStore } from '../stores/navStore'
import { useWorkbenchStore } from '../stores/workbenchStore'

const PARTS: { value: PartName; label: string }[] = [
  { value: 'verse', label: T.paja.verse },
  { value: 'chorus', label: T.paja.chorus },
  { value: 'intro', label: T.parts.intro },
]
/** Bass letters beyond the lane's own: the approaches into the next root (lib/styles/fun.ts). */
const APPROACHES = ['A', '<', '>', 'v', '^', 'D']
const LENGTHS = [1, 2, 4, 8]

function laneEdit(lane: Lane): LaneEdit {
  return { bars: lane.bars, weight: lane.weight, alts: lane.alts }
}

/** The pattern workbench (Task 61, ux-patterns §4 Kuviopaja): see, loop, edit and export the dance styles' patterns. */
export function Paja() {
  const go = useNavStore((s) => s.go)
  const { edits, styleId, part, laneKey, patternId, listen, choose, editLane, resetLane } = useWorkbenchStore()
  // Loading shows on the play button while the instruments decode.
  const loading = useSyncExternalStore(subscribe, getPlayback).status === 'loading'
  const [looping, setLooping] = useState(false)
  const [exported, setExported] = useState(false)

  const base = FUN_STYLES.find((s) => s.id === styleId) ?? FUN_STYLES[0]
  const style = editedFunStyle(base, edits)
  const lanes = lanesOf(style.parts[part])
  const ref = lanes.find((l) => l.key === laneKey) ?? lanes[0]
  const patterns = patternsOf(ref.lane)
  const selected = patterns.find((p) => p.id === patternId) ?? patterns[0]
  const beats = Math.max(1, selected.steps.length / 4)
  const letters = [...Object.keys(ref.lane.vel), ...(ref.kind === 'bass' ? APPROACHES.filter((a) => !(a in ref.lane.vel)) : [])]

  // The loop follows every change: style, part, lane, pattern, edit, listening.
  useEffect(() => {
    if (looping) void loopPattern(style, part, ref, selected.id, listen)
    // The inputs below decide the loop (style and lane objects are rebuilt every render).
  }, [looping, edits, styleId, part, ref.key, selected.id, listen])

  useEffect(() => () => stop(), [])

  const save = (lane: Lane) => editLane(laneEdit(lane))
  const updateAlt = (id: string, change: Partial<LanePattern>) =>
    save({ ...ref.lane, alts: ref.lane.alts?.map((a) => (a.id === id ? { ...a, ...change } : a)) })
  const setSteps = (steps: string) => {
    const own = /^bar(\d+)$/.exec(selected.id)
    if (own) save({ ...ref.lane, bars: ref.lane.bars.map((b, i) => (i === Number(own[1]) ? steps : b)) })
    else updateAlt(selected.id, { steps })
  }
  const setWeight = (id: string, weight: number) => (id.startsWith('bar') ? save({ ...ref.lane, weight }) : updateAlt(id, { weight }))
  const newPattern = () => {
    const taken = new Set(patterns.map((p) => p.id))
    let n = 1
    while (taken.has(`alt${n}`)) n++
    const steps = selected.steps.length < 4 ? selected.steps.padEnd(16, '.') : selected.steps
    save({ ...ref.lane, alts: [...(ref.lane.alts ?? []), { id: `alt${n}`, steps, weight: 5, mask: selected.mask }] })
    choose({ patternId: `alt${n}` })
  }
  const exportEdits = () => {
    const text = exportFunEdits(edits)
    void navigator.clipboard?.writeText(text).catch(() => undefined)
    const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }))
    const a = document.createElement('a')
    a.href = url
    a.download = 'fun-edits.json'
    a.click()
    URL.revokeObjectURL(url)
    setExported(true)
    window.setTimeout(() => setExported(false), 2000)
  }
  const play = (id: string) => {
    if (looping && id === selected.id) {
      stop()
      setLooping(false)
      return
    }
    choose({ patternId: id })
    setLooping(true)
  }
  const nameOf = (id: string) => {
    const own = /^bar(\d+)$/.exec(id)
    return own ? fill(T.paja.ownBar, { n: Number(own[1]) + 1 }) : fill(T.paja.alt, { n: id.replace(/\D/g, '') || '?' })
  }

  return (
    <div className="mx-auto min-h-dvh max-w-md pb-6">
      <ScreenHeader title={T.paja.title} onBack={() => go('laulut')} />
      <div className="flex flex-col gap-3 px-3">
        <SegmentedControl
          label={T.paja.styleLabel}
          options={FUN_STYLES.map((s) => ({ value: s.id, label: T.styles[s.id] }))}
          value={styleId}
          onChange={(v) => choose({ styleId: v, patternId: 'bar0' })}
        />
        <SegmentedControl label={T.paja.partLabel} options={PARTS} value={part} onChange={(v) => choose({ part: v, patternId: 'bar0' })} />
        <div role="group" aria-label={T.paja.laneLabel} className="flex flex-wrap gap-1.5">
          {lanes.map((l) => (
            <Chip key={l.key} active={l.key === ref.key} onClick={() => choose({ laneKey: l.key, patternId: 'bar0' })}>
              {laneLabel(l, lanes)}
            </Chip>
          ))}
        </div>

        {patterns.map((p) => {
          const isSelected = p.id === selected.id
          return (
            <PatternCard
              key={p.id}
              name={nameOf(p.id)}
              beats={Math.max(1, p.steps.length / 4)}
              weight={p.weight}
              selected={isSelected}
              playing={looping && isSelected && !loading}
              onSelect={() => choose({ patternId: p.id })}
              onPlay={() => play(p.id)}
              onWeight={(w) => setWeight(p.id, w)}
            >
              {p.own ? (
                <p className="text-sm text-ink-muted">{T.paja.ownNoMask}</p>
              ) : (
                <>
                  <SegmentedControl
                    label={T.paja.length}
                    options={LENGTHS.map((n) => ({ value: n, label: fill(T.paja.beats, { n }) }))}
                    value={beats}
                    onChange={(n) => updateAlt(p.id, { steps: p.steps.padEnd(n * 4, '.').slice(0, n * 4) })}
                  />
                  <MaskChips mask={p.mask} onChange={(mask) => updateAlt(p.id, { mask })} />
                </>
              )}
              <StepGrid steps={p.steps} letters={letters} onChange={setSteps} />
            </PatternCard>
          )
        })}

        <SegmentedControl
          label={T.paja.listenLabel}
          options={[
            { value: 'all', label: T.paja.listenAll },
            { value: 'solo', label: T.paja.listenSolo },
            { value: 'mute', label: T.paja.listenMute },
          ]}
          value={listen}
          onChange={(v) => choose({ listen: v })}
        />
        <div className="flex gap-2">
          <Button icon={CopyPlus} onClick={newPattern} className="flex-1 px-2">
            {T.paja.newPattern}
          </Button>
          <Button icon={RotateCcw} onClick={() => { resetLane(); choose({ patternId: 'bar0' }) }} className="px-3">
            {T.paja.reset}
          </Button>
          <Button icon={Download} onClick={exportEdits} className="px-3">
            {exported ? T.paja.exported : T.paja.export}
          </Button>
        </div>
      </div>
    </div>
  )
}
