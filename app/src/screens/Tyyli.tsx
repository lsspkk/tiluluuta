import { useState } from 'react'
import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react'
import { WorldPage } from '../components/worlds/WorldPage'
import { shownWorlds, WORLDS } from '../lib/styles/worlds'
import { StyleTiles } from '../components/tyyli/StyleTiles'
import { LabSwitcher } from '../components/tyyli/LabSwitcher'
import type { FamilyId } from '../lib/styles/families'
import { FAMILIES, familyOfStyle } from '../lib/styles/families'
import { Button } from '../components/ui/Button'
import { Mixer } from '../components/tyyli/Mixer'
import { ScreenHeader } from '../components/ui/ScreenHeader'
import { SegmentedControl } from '../components/ui/SegmentedControl'
import { SongNav } from '../components/ui/SongNav'
import { preview, stop } from '../lib/audio/player'
import type { Song } from '../lib/song/song'
import { timeOf, withTime } from '../lib/song/song'
import type { StyleId, TimeSig } from '../lib/styles/styles'
import { getStyle, stylesFor, TIME_SIGS } from '../lib/styles/styles'
import { useNavStore } from '../stores/navStore'
import { useCurrentSong, useSongStore } from '../stores/songStore'
import { T } from '../lib/texts/fi'

type Slot = keyof Song['styles']

const METER_HINTS: Record<TimeSig, string> = { '4/4': T.tyyli.meter4, '3/4': T.tyyli.meter3, '2/4': T.tyyli.meter2, '6/8': T.tyyli.meter68 }

/** `label` is the short row label, `title` the picker screen's title. */
const STYLE_SLOTS: { key: Slot; label: string; title: string }[] = [
  { key: 'A', label: T.tyyli.slotA, title: T.tyyli.styleA },
  { key: 'B', label: T.tyyli.slotB, title: T.tyyli.styleB },
  { key: 'frame', label: T.tyyli.slotFrame, title: T.tyyli.styleFrame },
]

/**
 * How the band plays: time signature, one style for the whole song (a tap plays it), per-part
 * styles behind "Osat erikseen", and the mixer (ux-patterns §4 Tyyli).
 */
export function Tyyli() {
  const song = useCurrentSong()
  const updateSong = useSongStore((s) => s.updateSong)
  const go = useNavStore((s) => s.go)
  // The per-part style list is a sub-view with its own history step: back closes it (Task 36).
  const sub = useNavStore((s) => s.sub)
  const openSub = useNavStore((s) => s.openSub)
  const closeSub = useNavStore((s) => s.closeSub)
  const picking = STYLE_SLOTS.some((slot) => slot.key === sub) ? (sub as Slot) : null
  /** "Osat erikseen" opened: per-part rows shown even while all parts share a style. */
  const [split, setSplit] = useState(false)
  /** The family shown (4/4); null = the chosen style's. */
  const [familyPick, setFamilyPick] = useState<FamilyId | null>(null)
  const [mixerOpen, setMixerOpen] = useState(false)
  if (!song) return null

  const time = timeOf(song)
  const setTime = (t: TimeSig) => {
    if (t === time) return
    stop()
    updateSong((s) => withTime(s, t))
  }
  // A tap is heard at once: the part's preview when stopped, the next beat while the song plays.
  const setStyle = (key: Slot, id: StyleId) => {
    const next = { ...song, styles: { ...song.styles, [key]: id } }
    updateSong(() => next)
    void preview(next, key)
  }
  /** One style for the whole song: A plays its verse, B its chorus, the frame its intro and ending. */
  const setSongStyle = (id: StyleId) => {
    const next = { ...song, styles: { frame: id, A: id, B: id } }
    updateSong(() => next)
    void preview(next)
  }
  const { A, B, frame } = song.styles
  const same = A === B && B === frame
  const showParts = split || !same

  const all = stylesFor(time)
  // 4/4: the family picked, else the chosen style's, else the first.
  const family = time === '4/4' ? (FAMILIES.find((f) => f.id === familyPick) ?? familyOfStyle(getStyle(A, time).id) ?? FAMILIES[0]) : undefined
  const shown = family ? family.styles.map((id) => all.find((st) => st.id === id)).filter((st) => st !== undefined) : all
  const lab = family ? shownWorlds().find((w) => w.id === family.world) : undefined

  const world = WORLDS.find((w) => w.id === sub)
  if (world) return <WorldPage world={world} onBack={closeSub} />
  if (picking) {
    const slot = STYLE_SLOTS.find((s) => s.key === picking)
    return (
      <div className="mx-auto min-h-dvh max-w-md pb-20">
        <ScreenHeader title={slot?.title ?? ''} onBack={closeSub} backLabel={T.nav.style} backIcon={ChevronLeft} />
        <div className="px-3">
          <StyleTiles styles={stylesFor(time)} chosen={getStyle(song.styles[picking], time).id} onPick={(id) => setStyle(picking, id)} />
        </div>
        <SongNav />
      </div>
    )
  }

  return (
    <div className="mx-auto min-h-dvh max-w-md pb-20">
      <ScreenHeader title={song.name} onBack={() => go('laulut')} />

      <section className="px-3">
        <SegmentedControl<TimeSig>
          label={T.tyyli.meter}
          className="mt-1"
          value={time}
          onChange={setTime}
          options={TIME_SIGS.map((t) => ({ value: t, label: t }))}
        />
        <p className="mt-0.5 text-sm text-ink-muted">{METER_HINTS[time]}</p>
      </section>

      {/* 4/4: one group at a time; its lab banner switches the groups (ux-patterns § Tyyli, Task 90) */}
      <section className="mt-2 flex flex-col gap-2 px-3">
        {family && lab && (
          <LabSwitcher
            id={lab.id}
            name={lab.name}
            family={family.id}
            index={FAMILIES.indexOf(family)}
            count={FAMILIES.length}
            onMove={(step) => setFamilyPick(FAMILIES[(FAMILIES.indexOf(family) + step + FAMILIES.length) % FAMILIES.length].id)}
            onOpen={() => openSub(lab.id)}
          />
        )}
        <StyleTiles styles={shown} chosen={same ? getStyle(A, time).id : null} onPick={setSongStyle} />
      </section>

      <section className="mt-3 px-3">
        <Button variant="text" icon={showParts ? ChevronDown : ChevronRight} onClick={() => setSplit(!split)} className="px-1">
          {T.tyyli.splitParts}
        </Button>
        {showParts && (
          <ul aria-label={T.tyyli.splitParts} className="divide-y divide-ink/10 overflow-hidden rounded-xl bg-surface">
            {STYLE_SLOTS.map((slot) => {
              const style = getStyle(song.styles[slot.key], time)
              return (
                <li key={slot.key}>
                  <button
                    type="button"
                    onClick={() => openSub(slot.key)}
                    className="flex min-h-14 w-full items-center gap-3 px-3 py-1.5 text-left active:bg-primary/10"
                  >
                    <span className="w-20 shrink-0 text-sm leading-tight font-semibold text-ink-muted">{slot.label}</span>
                    <span className="min-w-0 flex-1 truncate text-lg leading-tight font-bold">{style.name}</span>
                    <ChevronRight size={22} className="shrink-0 text-ink-muted" aria-hidden />
                  </button>
                </li>
              )
            })}
          </ul>
        )}
        <Button variant="text" icon={mixerOpen ? ChevronDown : ChevronRight} onClick={() => setMixerOpen(!mixerOpen)} className="px-1">
          {T.tyyli.mixerToggle}
        </Button>
      </section>
      {mixerOpen && <Mixer />}

      <SongNav />
    </div>
  )
}
