import { ScreenHeader } from '../components/ui/ScreenHeader'
import { TunerDial } from '../components/ui/TunerDial'
import { useMicPitch } from '../hooks/useMicPitch'
import { playNote } from '../lib/audio/band'
import type { TunerSettings } from '../lib/audio/tuner'
import { useNavStore } from '../stores/navStore'
import { T } from '../lib/texts/fi'

const ACCURACY_CENTS = 10

/** Calm, forgiving settings (the "calm" step of the scales tuner). */
const SETTINGS: Partial<TunerSettings> = {
  referenceA4Hz: 440,
  sensitivity: 1,
  clarityThreshold: 0.5,
  smoothingFrames: 12,
  confirmFrames: 4,
}

interface OpenString {
  name: string
  midi: number
}

/** Open strings, low to high, with Finnish names (H, not B). */
const VIOLIN: OpenString[] = [
  { name: 'G', midi: 55 },
  { name: 'D', midi: 62 },
  { name: 'A', midi: 69 },
  { name: 'E', midi: 76 },
]
const GUITAR: OpenString[] = [
  { name: 'E', midi: 40 },
  { name: 'A', midi: 45 },
  { name: 'D', midi: 50 },
  { name: 'G', midi: 55 },
  { name: 'H', midi: 59 },
  { name: 'E', midi: 64 },
]
const ALL_STRINGS = [...VIOLIN, ...GUITAR]

function advice(cents: number | null, onString: boolean): string {
  if (cents == null) return T.viritin.playString
  if (!onString) return T.viritin.notOpenString
  if (Math.abs(cents) <= ACCURACY_CENTS) return T.viritin.inTune
  return cents < 0 ? T.viritin.tooLow : T.viritin.tooHigh
}

/** Tuner for violin and guitar: open the mic, play a string, follow the needle. Tap a string to hear it. */
export function Viritin() {
  const go = useNavStore((s) => s.go)
  const pitch = useMicPitch(SETTINGS)
  const string = ALL_STRINGS.find((s) => s.midi === pitch.midi)
  const inTune = string != null && pitch.cents != null && Math.abs(pitch.cents) <= ACCURACY_CENTS
  const noteLetter = pitch.noteName?.replace(/-?\d+$/, '').replace('#', '♯') ?? '–'

  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col pb-8">
      <ScreenHeader title={T.viritin.title} onBack={() => go('laulut')} />

      <section className="flex flex-1 flex-col items-center gap-4 px-4 pt-4">
        <TunerDial cents={pitch.cents} accuracyCents={ACCURACY_CENTS} />
        <div
          className={`font-display-fun -mt-4 text-8xl leading-none font-extrabold ${inTune ? 'text-green-600' : 'text-ink'}`}
        >
          {noteLetter}
        </div>
        <p className="h-8 text-center text-xl font-semibold" aria-live="polite">
          {pitch.listening ? advice(pitch.cents, string != null) : T.viritin.start}
        </p>
        {pitch.error && <p className="text-center text-red-700">{T.viritin.micError}</p>}

        <p className="-mb-2 self-start font-semibold text-ink-muted">{T.viritin.hearString}</p>
        {[
          { label: T.viritin.violin, strings: VIOLIN, cols: 'grid-cols-4' },
          { label: T.viritin.guitar, strings: GUITAR, cols: 'grid-cols-6' },
        ].map((row) => (
          <div key={row.label} className="w-full">
            <div className="mb-1 text-sm font-semibold text-ink-muted">{row.label}</div>
            <div className={`grid gap-1.5 ${row.cols}`}>
              {row.strings.map((s) => (
                <button
                  key={s.midi}
                  type="button"
                  onClick={() => playNote(s.midi)}
                  className={`font-display-fun h-16 rounded-2xl border-2 text-3xl font-extrabold ${
                    string?.midi === s.midi
                      ? inTune
                        ? 'border-green-700 bg-green-500 text-white'
                        : 'border-control bg-amber-300'
                      : 'border-transparent bg-surface'
                  }`}
                >
                  {s.name}
                </button>
              ))}
            </div>
          </div>
        ))}
        <p className="text-center text-ink-muted">{T.viritin.reference}</p>
      </section>

      <div className="px-4">
        <button
          type="button"
          onClick={() => (pitch.listening ? pitch.stop() : void pitch.start())}
          className={`font-display-fun min-h-20 w-full rounded-3xl border-4 border-control text-3xl font-extrabold text-white shadow-[0_6px_0_0_var(--color-control)] active:translate-y-1.5 active:shadow-none ${
            pitch.listening ? 'bg-ink' : 'bg-primary'
          }`}
        >
          {pitch.listening ? T.viritin.micOff : T.viritin.micOn}
        </button>
      </div>
    </div>
  )
}
