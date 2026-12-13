import { useEffect, useState } from 'react'
import { Check, ChevronLeft, ClipboardCopy } from 'lucide-react'
import { Button } from '../ui/Button'
import { Chip } from '../paja/Chip'
import { ScreenHeader } from '../ui/ScreenHeader'
import { SegmentedControl } from '../ui/SegmentedControl'
import { SongNav } from '../ui/SongNav'
import { OptionSlider } from './OptionSlider'
import { loopPattern } from '../../lib/audio/patternLoop'
import { stop } from '../../lib/audio/player'
import type { FunStyle, Lane } from '../../lib/styles/fun'
import { beatsOfStyle } from '../../lib/styles/fun'
import type { LaneRef, PartName } from '../../lib/styles/funEdits'
import { lanesOf } from '../../lib/styles/funEdits'
import { laneLabel } from '../../lib/styles/laneLabel'
import type { LaneOption } from '../../lib/styles/moves'
import { competing, endingOf, isPlain, laneOptions, shareOf, STEP_VIEWS, tagOf } from '../../lib/styles/moves'
import type { Step } from '../../lib/styles/pick'
import { editedFunStyle, exportFunEdits } from '../../lib/styles/styles'
import { copyText } from '../../lib/util/clipboard'
import type { World } from '../../lib/styles/worlds'
import { worldStyles } from '../../lib/styles/worlds'
import { T, fill } from '../../lib/texts/fi'
import { useWorkbenchStore } from '../../stores/workbenchStore'

interface WorldPageProps {
  world: World
  onBack: () => void
}

/** The song's parts A–D: A plays the style's verse, B its chorus, C and D their own (copies until set). */
const PARTS: { value: PartName; label: string }[] = [
  { value: 'verse', label: 'A' },
  { value: 'chorus', label: 'B' },
  { value: 'c', label: 'C' },
  { value: 'd', label: 'D' },
]
type Tab = 'style' | 'common' | 'rare'
const TABS: { value: Tab; label: string }[] = [
  { value: 'style', label: T.worlds.playStyle },
  { value: 'common', label: T.worlds.common },
  { value: 'rare', label: T.worlds.rare },
]

/** The plain options of a lane: the own bars and the unmasked alternatives (moves are listed per change). */
const plainOptions = (lane: Lane, style: FunStyle) => laneOptions(lane, beatsOfStyle(style), style.grid ?? 4).filter(isPlain)
const hasMoves = (lane: Lane) => !!lane.alts?.some((a) => endingOf(a.id))

/**
 * A style world (Task 56, ux-patterns §4 Style worlds): one style at a time, every instrument's
 * options, then the moves into the next chord for the chosen change; how often as a slider.
 */
export function WorldPage({ world, onBack }: WorldPageProps) {
  const edits = useWorkbenchStore((s) => s.edits)
  const setLaneEdit = useWorkbenchStore((s) => s.setLaneEdit)
  const [part, setPart] = useState<PartName>('verse')
  const [tab, setTab] = useState<Tab>('style')
  const [styleId, setStyleId] = useState<string | null>(null)
  const [step, setStep] = useState<Step>('V-I')
  const [playing, setPlaying] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  useEffect(() => () => stop(), [])

  const halt = () => {
    stop()
    setPlaying(null)
  }
  /** Changes a choice above the rows: stops the loop first. */
  const change = <V,>(set: (v: V) => void) => (v: V) => {
    halt()
    set(v)
  }

  const styles = worldStyles(world).map((s) => editedFunStyle(s, edits))
  const style: FunStyle | undefined = styles.find((s) => s.id === styleId) ?? styles[0]
  if (!style) return null
  const lanes = lanesOf(style.parts[part])
  const withOptions = lanes.filter((l) => plainOptions(l.lane, style).length > 1)
  const withMoves = lanes.filter((l) => hasMoves(l.lane))

  const setWeight = (ref: LaneRef, id: string, weight: number) => {
    const lane: Lane = id === 'own' ? { ...ref.lane, weight } : { ...ref.lane, alts: ref.lane.alts?.map((a) => (a.id === id ? { ...a, weight } : a)) }
    setLaneEdit(style.id, part, ref.key, { bars: lane.bars, weight: lane.weight, alts: lane.alts })
  }
  const nameOf = (ref: LaneRef, o: LaneOption) => {
    if (o.id === 'own') return T.worlds.basic
    if (o.id === 'synk') return T.worlds.syncopated
    if (o.id === 'synk3') return T.worlds.syncopated3
    const ending = endingOf(o.id)
    if (ending) {
      // P3: the third, then the scale passing note; a lead: how the chord's voices move.
      const line = /^([PH])(.+)$/.exec(ending)
      if (line) return `${line[2]} → ${T.worlds.endings[line[1]]}`
      const name = T.worlds.leads[ending] ?? T.worlds.endings[ending] ?? ending
      return tagOf(o.id) ? `${name} · ${T.worlds.tied}` : name
    }
    const n = plainOptions(ref.lane, style).filter((p) => p.id !== 'own').findIndex((p) => p.id === o.id) + 1
    return fill(T.paja.alt, { n }) + (o.beats !== beatsOfStyle(style) ? ` · ${o.beats}` : '')
  }

  const rows = (ref: LaneRef, options: LaneOption[], groupOf: (o: LaneOption) => LaneOption[], over?: Step) => (
    <div key={ref.key} className="flex flex-col gap-0.5">
      <h3 className="pt-1 text-xs font-bold text-ink-muted">{laneLabel(ref, lanes)}</h3>
      {options.map((o) => {
        const key = `${style.id}|${part}|${ref.key}|${o.id}|${over ?? ''}`
        return (
          <OptionSlider
            key={key}
            weight={o.weight}
            share={shareOf(o, groupOf(o))}
            playing={playing === key}
            onPlay={() => {
              if (playing === key) return halt()
              setPlaying(key)
              void loopPattern(style, part, ref, o.id === 'own' ? 'bar0' : o.id, 'all', over)
            }}
            onWeight={(w) => setWeight(ref, o.id, w)}
          >
            {nameOf(ref, o)}
          </OptionSlider>
        )
      })}
    </div>
  )

  return (
    <div className="mx-auto min-h-dvh max-w-md pb-20">
      <ScreenHeader title={world.name} onBack={onBack} backLabel={T.nav.style} backIcon={ChevronLeft} />
      <div className="flex flex-col gap-1.5 px-2">
        <SegmentedControl label={T.paja.partLabel} options={PARTS} value={part} onChange={change(setPart)} />
        <SegmentedControl
          label={T.worlds.tabLabel}
          options={TABS}
          value={tab}
          onChange={change((t: Tab) => {
            setTab(t)
            const first = STEP_VIEWS.find((v) => v.common === (t === 'common'))
            if (t !== 'style' && first && STEP_VIEWS.find((v) => v.step === step)?.common !== (t === 'common')) setStep(first.step)
          })}
        />
        {styles.length > 1 && (
          <div role="group" aria-label={T.paja.styleLabel} className="flex flex-wrap gap-1.5">
            {styles.map((s) => (
              <Chip key={s.id} active={s.id === style.id} onClick={() => change(setStyleId)(s.id)}>
                {T.styles[s.id]}
              </Chip>
            ))}
          </div>
        )}
        {tab === 'style' &&
          withOptions.map((ref) => {
            const options = plainOptions(ref.lane, style)
            return rows(ref, options, (o) => competing(options, o.beats))
          })}
        {tab !== 'style' && withMoves.length > 0 && (
          <>
            <div role="group" aria-label={tab === 'common' ? T.worlds.common : T.worlds.rare} className="flex flex-wrap gap-1.5">
              {STEP_VIEWS.filter((v) => v.common === (tab === 'common')).map((v) => (
                <Chip key={v.step} active={step === v.step} onClick={() => change(setStep)(v.step)}>
                  {v.label}
                </Chip>
              ))}
            </div>
            {withMoves.map((ref) => {
              const group = competing(laneOptions(ref.lane, beatsOfStyle(style), style.grid ?? 4), beatsOfStyle(style), step)
              return rows(ref, group, () => group, step)
            })}
          </>
        )}
        <Button
          icon={copied ? Check : ClipboardCopy}
          onClick={() => {
            void copyText(exportFunEdits(edits)).then((ok) => {
              if (!ok) return
              setCopied(true)
              setTimeout(() => setCopied(false), 2000)
            })
          }}
          className="mt-3 w-full"
        >
          {copied ? T.worlds.copied : T.worlds.copyChoices}
        </Button>
      </div>
      <SongNav />
    </div>
  )
}
