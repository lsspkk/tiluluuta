import { useEffect, useMemo, useState, useSyncExternalStore } from 'react'
import { CopyPlus, LoaderCircle, Play, Square } from 'lucide-react'
import { Button } from '../ui/Button'
import { ChordSheet } from '../ui/ChordSheet'
import { SegmentedControl } from '../ui/SegmentedControl'
import { arrange } from '../../lib/audio/arrange'
import { getPlayback, play, stop, subscribe } from '../../lib/audio/player'
import { meterOf } from '../../lib/song/song'
import type { Chart } from '../../lib/songbook/songbook'
import { breakOptions, chartBars, ownBreak, toSong, withBreak } from '../../lib/songbook/songbook'
import { useNavStore } from '../../stores/navStore'
import { useSongStore } from '../../stores/songStore'
import { T, fill } from '../../lib/texts/fi'

interface ChartViewProps {
  /** As the collection has it, before the choice of bars between the verses. */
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
export function ChartView({ chart: written }: ChartViewProps) {
  const [breakBars, setBreakBars] = useState(() => ownBreak(written))
  const options = useMemo(() => breakOptions(written).map((n) => ({ value: n, label: String(n) })), [written])
  const chart = useMemo(() => withBreak(written, breakBars), [written, breakBars])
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

  function handleBreak(bars: number) {
    stop()
    setBreakBars(bars)
  }

  function handleCopy() {
    stop()
    // A fresh copy each time: its own id, so changing it never touches the collection.
    addSong(toSong(chart))
    go('soitto')
  }

  const { source } = chart
  const method = { score: T.kokoelmat.fromScore, charts: T.kokoelmat.fromCharts, ear: T.kokoelmat.fromEar, theory: T.kokoelmat.fromTheory }[source.method]
  const licences: Record<string, string> = { 'public domain': T.kokoelmat.licencePublic, 'common practice': T.kokoelmat.licenceCommon }
  const licence = licences[source.licence] ?? T.kokoelmat.licenceChords
  const sheet = status !== 'stopped' && playback.arrangement ? playback.arrangement : arrangement

  return (
    <>
      <div className="flex flex-col gap-0.5 px-3 pb-2 text-xs leading-snug text-ink-muted">
        {(chart.otherTitles?.length || chart.music) && (
          <p>{[chart.otherTitles?.join(' · '), chart.music && fill(T.kokoelmat.music, { who: chart.music })].filter(Boolean).join(' — ')}</p>
        )}
        <p>
          {licence}{' '}
          {fill(method, { hosts: hostsOf(source.urls) })}
        </p>
        {chart.examples?.length ? <p>{fill(T.kokoelmat.examples, { songs: chart.examples.join(', ') })}</p> : null}
        {approximations.length > 0 && <p>{fill(T.kokoelmat.simpler, { chords: approximations.join(', ') })}</p>}
        {fitted && <p>{T.kokoelmat.fitted}</p>}
      </div>

      {options.length > 0 && (
        <div className="flex items-center gap-3 px-3 pb-2">
          <span className="min-w-0 flex-1 text-sm leading-tight">{T.kokoelmat.breakBars}</span>
          <SegmentedControl options={options} value={breakBars} onChange={handleBreak} label={T.kokoelmat.breakBars} className="w-52 shrink-0" />
        </div>
      )}

      <section className={`relative min-h-0 flex-1 px-1 ${status === 'playing' ? 'overflow-hidden' : 'overflow-y-auto'}`}>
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
