import { ScreenHeader } from '../components/ui/ScreenHeader'
import { SongNav } from '../components/ui/SongNav'
import type { Song } from '../lib/song/song'
import { meterOf, resizeBars } from '../lib/song/song'
import type { Meter, StyleId } from '../lib/styles/styles'
import { defaultStyles, getStyle, METERS, stylesFor } from '../lib/styles/styles'
import { useNavStore } from '../stores/navStore'
import { useCurrentSong, useSongStore } from '../stores/songStore'
import { T } from '../lib/texts/fi'

const METER_HINTS: Record<Meter, string> = { 4: T.tyyli.meter4, 3: T.tyyli.meter3, 2: T.tyyli.meter2 }

const STYLE_SLOTS: { key: keyof Song['styles']; label: string }[] = [
  { key: 'A', label: T.tyyli.styleA },
  { key: 'B', label: T.tyyli.styleB },
  { key: 'frame', label: T.tyyli.styleFrame },
]

/** How the band plays: the time signature and a style for A, for B and for the frame parts. */
export function Tyyli() {
  const song = useCurrentSong()
  const updateSong = useSongStore((s) => s.updateSong)
  const go = useNavStore((s) => s.go)
  if (!song) return null

  const meter = meterOf(song)
  const setMeter = (m: Meter) => {
    if (m !== meter) updateSong((s) => ({ ...s, meter: m, styles: defaultStyles(m), parts: resizeBars(s, m) }))
  }
  const setStyle = (key: keyof Song['styles'], id: StyleId) =>
    updateSong((s) => ({ ...s, styles: { ...s.styles, [key]: id } }))

  return (
    <div className="mx-auto min-h-dvh max-w-md pb-28">
      <ScreenHeader title={T.tyyli.title} subtitle={song.name} onBack={() => go('laulut')} />

      <section className="px-4">
        <h2 className="text-lg font-semibold text-ink-muted">{T.tyyli.meter}</h2>
        <div className="mt-2 grid grid-cols-3 gap-2">
          {METERS.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMeter(m)}
              className={`flex min-h-16 flex-col items-center justify-center rounded-2xl border-2 ${
                m === meter ? 'border-control bg-primary text-white' : 'border-transparent bg-surface'
              }`}
            >
              <span className="font-display-fun text-2xl leading-none font-extrabold">{m}/4</span>
              <span className={`text-sm ${m === meter ? 'text-white/85' : 'text-ink-muted'}`}>{METER_HINTS[m]}</span>
            </button>
          ))}
        </div>
      </section>

      {STYLE_SLOTS.map((slot) => (
        <section key={slot.key} className="mt-6 px-4">
          <h2 className="text-lg font-semibold text-ink-muted">{slot.label}</h2>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {stylesFor(meter).map((style) => {
              const active = getStyle(song.styles[slot.key], meter).id === style.id
              return (
                <button
                  key={style.id}
                  type="button"
                  onClick={() => setStyle(slot.key, style.id)}
                  className={`flex min-h-16 flex-col items-start justify-center rounded-2xl border-2 px-3 text-left ${
                    active ? 'border-control bg-primary text-white' : 'border-transparent bg-surface'
                  }`}
                >
                  <span className="text-xl font-bold">{style.name}</span>
                  <span className={`text-sm ${active ? 'text-white/85' : 'text-ink-muted'}`}>{style.hint}</span>
                </button>
              )
            })}
          </div>
        </section>
      ))}

      <SongNav />
    </div>
  )
}
