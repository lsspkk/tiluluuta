import { useEffect, useMemo, useSyncExternalStore } from 'react'
import { CopyPlus, LoaderCircle, Play, Square } from 'lucide-react'
import { Button } from '../ui/Button'
import { ChordSheet } from '../ui/ChordSheet'
import { arrange } from '../../lib/audio/arrange'
import { getPlayback, play, stop, subscribe } from '../../lib/audio/player'
import { meterOf } from '../../lib/song/song'
import type { Chart } from '../../lib/songbook/songbook'
import { chartBars, toSong } from '../../lib/songbook/songbook'
import { useNavStore } from '../../stores/navStore'
import { useSongStore } from '../../stores/songStore'
import { T, fill } from '../../lib/texts/fi'

interface ChartViewProps {
  chart: Chart
}

/** The site names of the chart's sources, "www." dropped: "nuotit.info, guitartabsexplorer.com". */
function hostsOf(urls: string[]): string {
  const hosts = urls.map((u) => new URL(u).hostname.replace(/^www\./, ''))
  return [...new Set(hosts)].join(', ')
}

/**
 * One chart of a collection (ux-patterns §4 Sointulappuja netistä): where it came from, the
 * read-only sheet, listen and copy. The preview plays the chart as a song; leaving stops it.
 */
export function ChartView({ chart }: ChartViewProps) {
  const song = useMemo(() => toSong(chart), [chart])
  const arrangement = useMemo(() => arrange(song), [song])
  const { approximations, fitted } = useMemo(() => chartBars(chart, meterOf(song)), [chart, song])
  const playback = useSyncExternalStore(subscribe, getPlayback)
  const status = playback.preview ? 'stopped' : playback.status
  const addSong = useSongStore((s) => s.addSong)
  const go = useNavStore((s) => s.go)

  useEffect(() => () => stop(), [])

  function handleListen() {
    if (status === 'stopped') void play(song)
    else stop()
  }

  function handleCopy() {
    stop()
    // A fresh copy each time: its own id, so changing it never touches the collection.
    addSong(toSong(chart))
    go('soitto')
  }

  const { source } = chart
  const method = source.method === 'score' ? T.kokoelmat.fromScore : source.method === 'charts' ? T.kokoelmat.fromCharts : T.kokoelmat.fromEar
  const sheet = status !== 'stopped' && playback.arrangement ? playback.arrangement : arrangement

  return (
    <>
      <div className="flex flex-col gap-0.5 px-3 pb-2 text-xs leading-snug text-ink-muted">
        {(chart.otherTitles?.length || chart.music) && (
          <p>{[chart.otherTitles?.join(' · '), chart.music && fill(T.kokoelmat.music, { who: chart.music })].filter(Boolean).join(' — ')}</p>
        )}
        <p>
          {source.licence === 'public domain' ? T.kokoelmat.licencePublic : T.kokoelmat.licenceChords}{' '}
          {fill(method, { hosts: hostsOf(source.urls) })}
        </p>
        {approximations.length > 0 && <p>{fill(T.kokoelmat.simpler, { chords: approximations.join(', ') })}</p>}
        {fitted && <p>{T.kokoelmat.fitted}</p>}
      </div>

      <section className={`relative min-h-0 flex-1 px-2 ${status === 'playing' ? 'overflow-hidden' : 'overflow-y-auto'}`}>
        <ChordSheet arrangement={sheet} songKey={song.key ?? null} beatSeconds={60 / song.bpm} playing={status === 'playing'} />
      </section>

      <nav className="border-t border-ink/10 bg-surface/95 pb-[env(safe-area-inset-bottom)]">
        <div className="flex items-center gap-2 p-2">
          <Button size="lg" icon={status === 'loading' ? LoaderCircle : status === 'playing' ? Square : Play} onClick={handleListen}>
            {status === 'loading' ? T.kokoelmat.loading : status === 'playing' ? T.kokoelmat.stop : T.kokoelmat.listen}
          </Button>
          <Button variant="filled" size="lg" icon={CopyPlus} onClick={handleCopy} className="ml-auto">
            {T.kokoelmat.copy}
          </Button>
        </div>
      </nav>
    </>
  )
}
