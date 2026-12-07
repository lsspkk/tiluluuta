import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { StyleList } from '../components/tyyli/StyleList'
import { Button } from '../components/ui/Button'
import { Mixer } from '../components/tyyli/Mixer'
import { ScreenHeader } from '../components/ui/ScreenHeader'
import { SegmentedControl } from '../components/ui/SegmentedControl'
import { SongNav } from '../components/ui/SongNav'
import { preview, stop } from '../lib/audio/player'
import type { Song } from '../lib/song/song'
import { meterOf, resizeBars } from '../lib/song/song'
import type { Meter, StyleId } from '../lib/styles/styles'
import { defaultStyles, getStyle, METERS, stylesFor } from '../lib/styles/styles'
import { useNavStore } from '../stores/navStore'
import { useCurrentSong, useSongStore } from '../stores/songStore'
import { T } from '../lib/texts/fi'

type Slot = keyof Song['styles']

const METER_HINTS: Record<Meter, string> = { 4: T.tyyli.meter4, 3: T.tyyli.meter3, 2: T.tyyli.meter2 }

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
  if (!song) return null

  const meter = meterOf(song)
  const setMeter = (m: Meter) => {
    if (m === meter) return
    stop()
    updateSong((s) => ({ ...s, meter: m, styles: defaultStyles(m), parts: resizeBars(s, m) }))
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

  if (picking) {
    const slot = STYLE_SLOTS.find((s) => s.key === picking)
    return (
      <div className="mx-auto min-h-dvh max-w-md pb-20">
        <ScreenHeader title={slot?.title ?? ''} onBack={closeSub} backLabel={T.nav.style} backIcon={ChevronLeft} />
        <div className="px-3">
          <StyleList styles={stylesFor(meter)} chosen={getStyle(song.styles[picking], meter).id} onPick={(id) => setStyle(picking, id)} />
        </div>
        <SongNav />
      </div>
    )
  }

  return (
    <div className="mx-auto min-h-dvh max-w-md pb-20">
      <ScreenHeader title={song.name} onBack={() => go('laulut')} />

      <section className="px-3">
        <SegmentedControl<Meter>
          label={T.tyyli.meter}
          className="mt-1"
          value={meter}
          onChange={setMeter}
          options={METERS.map((m) => ({ value: m, label: `${m}/4` }))}
        />
        <p className="mt-0.5 text-sm text-ink-muted">{METER_HINTS[meter]}</p>
      </section>

      <section className="mt-2 px-3">
        <StyleList styles={stylesFor(meter)} chosen={same ? getStyle(A, meter).id : null} onPick={setSongStyle} />
      </section>

      <section className="mt-2 px-3">
        {!showParts && (
          <Button variant="text" icon={ChevronRight} onClick={() => setSplit(true)} className="px-1">
            {T.tyyli.splitParts}
          </Button>
        )}
        {showParts && (
          <ul aria-label={T.tyyli.splitParts} className="divide-y divide-ink/10 overflow-hidden rounded-xl bg-surface">
            {STYLE_SLOTS.map((slot) => {
              const style = getStyle(song.styles[slot.key], meter)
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
      </section>

      <div className="mt-4">
        <Mixer />
      </div>

      <SongNav />
    </div>
  )
}
