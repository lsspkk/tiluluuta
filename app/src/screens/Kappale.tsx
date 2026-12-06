import { ScreenHeader } from '../components/ui/ScreenHeader'
import { SongNav } from '../components/ui/SongNav'
import { sillyName } from '../lib/song/sillyNames'
import type { PartId } from '../lib/song/song'
import { emptyPartsInForm, PART_COLORS, PART_LABELS, STANDARD_FORM } from '../lib/song/song'
import { useNavStore } from '../stores/navStore'
import { useCurrentSong, useSongStore } from '../stores/songStore'
import { T } from '../lib/texts/fi'

const ADDABLE: PartId[] = ['intro', 'A', 'B', 'vali', 'loppu']

/** The song as a whole: its name and its form (part blocks in order). */
export function Kappale() {
  const song = useCurrentSong()
  const updateSong = useSongStore((s) => s.updateSong)
  const go = useNavStore((s) => s.go)
  if (!song) return null

  const setForm = (form: PartId[]) => updateSong((s) => ({ ...s, form }))
  const setName = (name: string) => updateSong((s) => ({ ...s, name }), false)
  const empty = emptyPartsInForm(song)

  return (
    <div className="mx-auto min-h-dvh max-w-md pb-28">
      <ScreenHeader title={T.kappale.title} subtitle={song.name} onBack={() => go('laulut')} />

      <section className="px-4">
        <label className="block text-lg font-semibold text-ink-muted" htmlFor="song-name">
          {T.kappale.nameLabel}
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
            {T.kappale.newName}
          </button>
        </div>
      </section>

      <section className="mt-6 px-4">
        <h2 className="text-lg font-semibold text-ink-muted">{T.kappale.form}</h2>
        <div className="mt-2 flex min-h-16 flex-wrap gap-2 rounded-3xl bg-surface p-3">
          {song.form.map((p, i) => (
            <span key={i} className={`flex h-12 items-center rounded-xl px-3 text-lg font-bold ${PART_COLORS[p]}`}>
              {PART_LABELS[p]}
            </span>
          ))}
          {song.form.length === 0 && <span className="self-center text-ink-muted">{T.kappale.formEmpty}</span>}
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
            {T.kappale.removeLast}
          </button>
          <button
            type="button"
            onClick={() => setForm([...STANDARD_FORM])}
            className="min-h-12 rounded-2xl bg-surface text-lg font-semibold"
          >
            {T.kappale.standardForm}
          </button>
        </div>
        {empty.length > 0 && (
          <button
            type="button"
            onClick={() => go('soinnut')}
            className="mt-3 w-full rounded-2xl bg-amber-100 p-3 text-left text-amber-900"
          >
            {T.kappale.emptyParts} <b>{empty.map((p) => PART_LABELS[p]).join(', ')}</b>. {T.kappale.addChords}
          </button>
        )}
      </section>

      <SongNav />
    </div>
  )
}
