import { DRUMS_CHANNEL, levelOf, MIX_MAX, MIX_NORMAL } from '../../lib/audio/mix'
import type { Song } from '../../lib/song/song'
import { timeOf } from '../../lib/song/song'
import { channelsOf, playsDrums } from '../../lib/styles/channels'
import { T } from '../../lib/texts/fi'
import { useMixStore } from '../../stores/mixStore'
import { Fader } from './Fader'

/** The channels' colours: the app's blue with a small shift per channel, so they tell apart without turning into a rainbow. */
const FADER_BLUES = ['bg-primary', 'bg-sky-500', 'bg-indigo-400', 'bg-blue-400', 'bg-cyan-500', 'bg-indigo-500']

const INSTRUMENTS: Record<string, string> = T.paja.instruments
const SHORT: Record<string, string> = T.mixer.short

/** The faders' names: the short name, unless two channels of the song would share it; then both keep their full name. */
function labelsOf(channels: string[]): string[] {
  const full = (c: string) => (c === DRUMS_CHANNEL ? T.mixer.drums : (INSTRUMENTS[c] ?? c))
  const short = channels.map((c) => SHORT[c] ?? full(c))
  return channels.map((c, i) => (short.filter((s) => s === short[i]).length > 1 ? full(c) : short[i]))
}

/**
 * The mixer on top of the style panel (Task 118): a fader for the kit and for every instrument the
 * song's styles play, in the style pads' dark panel. The levels are the device's: a fader moved
 * here holds in every style that plays that instrument.
 */
export function MixerFaders({ song }: { song: Song }) {
  const levels = useMixStore((s) => s.levels)
  const setLevel = useMixStore((s) => s.setLevel)
  const { A, B, frame } = song.styles
  const channels = channelsOf([A, B, frame], timeOf(song))
  const labels = labelsOf(channels)
  const drums = playsDrums([A, B, frame], timeOf(song))
  return (
    <div role="group" aria-label={T.mixer.title} className="mx-2 mb-1.5 flex gap-1.5 rounded-2xl bg-slate-900 p-1.5">
      {channels.map((c, i) => (
        <Fader
          key={c}
          label={labels[i]}
          value={levelOf(levels, c)}
          max={MIX_MAX}
          normal={MIX_NORMAL}
          colour={FADER_BLUES[i % FADER_BLUES.length]}
          disabled={c === DRUMS_CHANNEL && !drums}
          onChange={(v) => setLevel(c, v)}
        />
      ))}
    </div>
  )
}
