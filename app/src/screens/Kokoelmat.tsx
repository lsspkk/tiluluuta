import { BookOpen, ChevronLeft } from 'lucide-react'
import { ScreenHeader } from '../components/ui/ScreenHeader'
import { ChartView } from '../components/kokoelmat/ChartView'
import { SongbookRow } from '../components/kokoelmat/SongbookRow'
import { chordSymbol } from '../lib/theory/chords'
import { chordsOf } from '../lib/song/song'
import { COLLECTIONS, getCollection } from '../lib/songbook/collections'
import { toSong } from '../lib/songbook/songbook'
import type { Chart } from '../lib/songbook/songbook'
import { useNavStore } from '../stores/navStore'
import { T, fill } from '../lib/texts/fi'

/** The first chords of a chart's A part, as the song list shows a song's. */
function firstChords(chart: Chart): string {
  const song = toSong(chart)
  return chordsOf(song.parts.A).slice(0, 8).map((c) => chordSymbol(c, song.key)).join(' · ')
}

/**
 * "Sointulappuja netistä" (Task 93, ux-patterns §4): the collections, a collection's songs, one
 * chart. The level comes from the address: `#/kokoelmat[/<collection>[/<song>]]`.
 */
export function Kokoelmat() {
  const sub = useNavStore((s) => s.sub)
  const go = useNavStore((s) => s.go)
  const openSub = useNavStore((s) => s.openSub)
  const closeSub = useNavStore((s) => s.closeSub)
  const [collectionId, chartId] = (sub ?? '').split('/')
  const collection = getCollection(collectionId)
  const chart = collection?.songs.find((c) => c.id === chartId)

  if (collection && chart) {
    return (
      <div className="mx-auto flex h-dvh max-w-md flex-col">
        <ScreenHeader title={chart.title} onBack={closeSub} backIcon={ChevronLeft} backLabel={T.kokoelmat.back} />
        <ChartView key={chart.id} chart={chart} />
      </div>
    )
  }

  if (collection) {
    return (
      <div className="mx-auto min-h-dvh max-w-md pb-6">
        <ScreenHeader title={collection.title} onBack={closeSub} backIcon={ChevronLeft} backLabel={T.kokoelmat.back} />
        <main className="flex flex-col gap-1.5 px-3">
          {collection.songs.map((c) => (
            <SongbookRow key={c.id} title={c.title} detail={firstChords(c)} onClick={() => openSub(`${collection.id}/${c.id}`)} />
          ))}
        </main>
      </div>
    )
  }

  return (
    <div className="mx-auto min-h-dvh max-w-md pb-6">
      <ScreenHeader title={T.kokoelmat.title} onBack={() => go('laulut')} />
      <p className="px-3 pb-2 text-sm text-ink-muted">{T.kokoelmat.intro}</p>
      <main className="flex flex-col gap-1.5 px-3">
        {COLLECTIONS.map((c) => (
          <SongbookRow key={c.id} title={c.title} detail={fill(T.kokoelmat.songCount, { n: c.songs.length })} icon={BookOpen} onClick={() => openSub(c.id)} />
        ))}
      </main>
    </div>
  )
}
