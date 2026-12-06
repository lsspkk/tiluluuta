import { Delete, Dices, RotateCcw } from 'lucide-react'
import { Button } from '../components/ui/Button'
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
      <ScreenHeader title={song.name} onBack={() => go('laulut')} />

      <section className="px-3">
        <label className="block text-sm font-semibold text-ink-muted" htmlFor="song-name">
          {T.kappale.nameLabel}
        </label>
        <div className="mt-1 flex gap-2">
          <input
            id="song-name"
            value={song.name}
            onChange={(e) => setName(e.target.value)}
            className="font-display-fun h-11 min-w-0 flex-1 rounded-xl border-2 border-primary/30 bg-surface px-3 text-xl font-bold focus:border-primary focus:outline-none"
          />
          <Button icon={Dices} onClick={() => setName(sillyName(song.name))}>
            {T.kappale.newName}
          </Button>
        </div>
      </section>

      <section className="mt-3 px-3">
        <h2 className="text-sm font-semibold text-ink-muted">{T.kappale.form}</h2>
        <div className="mt-1 flex min-h-14 flex-wrap gap-2 rounded-xl bg-surface p-2">
          {song.form.map((p, i) => (
            <span key={i} className={`flex h-9 items-center rounded-lg px-2.5 text-base font-bold ${PART_COLORS[p]}`}>
              {PART_LABELS[p]}
            </span>
          ))}
          {song.form.length === 0 && <span className="self-center text-ink-muted">{T.kappale.formEmpty}</span>}
        </div>
        <div className="mt-2 grid grid-cols-5 gap-2">
          {ADDABLE.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setForm([...song.form, p])}
              className={`h-11 rounded-lg text-sm font-bold whitespace-nowrap ${PART_COLORS[p]}`}
            >
              +{PART_LABELS[p]}
            </button>
          ))}
        </div>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <Button icon={Delete} disabled={song.form.length === 0} onClick={() => setForm(song.form.slice(0, -1))}>
            {T.kappale.removeLast}
          </Button>
          <Button icon={RotateCcw} onClick={() => setForm([...STANDARD_FORM])}>
            {T.kappale.standardForm}
          </Button>
        </div>
        {empty.length > 0 && (
          <button
            type="button"
            onClick={() => go('soinnut')}
            className="mt-2 w-full rounded-xl bg-amber-100 p-2 text-left text-sm text-amber-900"
          >
            {T.kappale.emptyParts} <b>{empty.map((p) => PART_LABELS[p]).join(', ')}</b>. {T.kappale.addChords}
          </button>
        )}
      </section>

      <SongNav />
    </div>
  )
}
