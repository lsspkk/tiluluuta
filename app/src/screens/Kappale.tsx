import { ScreenHeader } from '../components/ui/ScreenHeader'
import { SongNav } from '../components/ui/SongNav'
import { sillyName } from '../lib/song/sillyNames'
import type { PartId, Song } from '../lib/song/song'
import { emptyPartsInForm, PART_COLORS, PART_LABELS, STANDARD_FORM } from '../lib/song/song'
import type { StyleId } from '../lib/styles/styles'
import { STYLES } from '../lib/styles/styles'
import { useNavStore } from '../stores/navStore'
import { useCurrentSong, useSongStore } from '../stores/songStore'

const ADDABLE: PartId[] = ['intro', 'A', 'B', 'vali', 'loppu']

const STYLE_SLOTS: { key: keyof Song['styles']; label: string }[] = [
  { key: 'A', label: 'A-osan tyyli' },
  { key: 'B', label: 'B-osan tyyli' },
  { key: 'frame', label: 'Intron, välin ja lopun tyyli' },
]

/** The song as a whole: its form (blocks in order), three styles and the name. */
export function Kappale() {
  const song = useCurrentSong()
  const updateSong = useSongStore((s) => s.updateSong)
  const go = useNavStore((s) => s.go)
  if (!song) return null

  const setForm = (form: PartId[]) => updateSong((s) => ({ ...s, form }))
  const setStyle = (key: keyof Song['styles'], id: StyleId) =>
    updateSong((s) => ({ ...s, styles: { ...s.styles, [key]: id } }))
  const setName = (name: string) => updateSong((s) => ({ ...s, name }), false)
  const empty = emptyPartsInForm(song)

  return (
    <div className="mx-auto min-h-dvh max-w-md pb-28">
      <ScreenHeader title="Kappale" onBack={() => go('laulut')} />

      <section className="px-4">
        <label className="block text-lg font-semibold text-ink-muted" htmlFor="song-name">
          Laulun nimi
        </label>
        <div className="mt-1 flex gap-2">
          <input
            id="song-name"
            value={song.name}
            onChange={(e) => setName(e.target.value)}
            className="font-display-fun min-h-14 min-w-0 flex-1 rounded-2xl border-2 border-control bg-surface px-3 text-2xl font-bold"
          />
          <button
            type="button"
            onClick={() => setName(sillyName(song.name))}
            className="min-h-14 rounded-2xl border-2 border-control bg-surface px-3 text-lg font-bold"
          >
            🎲 Uusi
          </button>
        </div>
      </section>

      <section className="mt-6 px-4">
        <h2 className="text-lg font-semibold text-ink-muted">Järjestys</h2>
        <div className="mt-2 flex min-h-16 flex-wrap gap-2 rounded-3xl bg-surface p-3">
          {song.form.map((p, i) => (
            <span key={i} className={`flex h-12 items-center rounded-xl px-3 text-lg font-bold ${PART_COLORS[p]}`}>
              {PART_LABELS[p]}
            </span>
          ))}
          {song.form.length === 0 && <span className="self-center text-ink-muted">Lisää osia alta.</span>}
        </div>
        <div className="mt-2 grid grid-cols-5 gap-1.5">
          {ADDABLE.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setForm([...song.form, p])}
              className={`min-h-14 rounded-xl text-base font-bold ${PART_COLORS[p]}`}
            >
              +{PART_LABELS[p]}
            </button>
          ))}
        </div>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <button
            type="button"
            disabled={song.form.length === 0}
            onClick={() => setForm(song.form.slice(0, -1))}
            className="min-h-12 rounded-2xl bg-surface text-lg font-semibold disabled:opacity-30"
          >
            ⌫ Pois viimeinen
          </button>
          <button
            type="button"
            onClick={() => setForm([...STANDARD_FORM])}
            className="min-h-12 rounded-2xl bg-surface text-lg font-semibold"
          >
            ⭐ Perusmuoto
          </button>
        </div>
        {empty.length > 0 && (
          <button
            type="button"
            onClick={() => go('soinnut')}
            className="mt-3 w-full rounded-2xl bg-amber-100 p-3 text-left text-amber-900"
          >
            Tyhjät osat jäävät pois: <b>{empty.map((p) => PART_LABELS[p]).join(', ')}</b>. Lisää soinnut →
          </button>
        )}
      </section>

      {STYLE_SLOTS.map((slot) => (
        <section key={slot.key} className="mt-6 px-4">
          <h2 className="text-lg font-semibold text-ink-muted">{slot.label}</h2>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {STYLES.map((style) => {
              const active = song.styles[slot.key] === style.id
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
