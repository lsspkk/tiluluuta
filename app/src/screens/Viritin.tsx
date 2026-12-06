import { ScreenHeader } from '../components/ui/ScreenHeader'
import { TunerDial } from '../components/ui/TunerDial'
import { useMicPitch } from '../hooks/useMicPitch'
import { playNote } from '../lib/audio/band'
import type { TunerSettings } from '../lib/audio/tuner'
import { useNavStore } from '../stores/navStore'

const ACCURACY_CENTS = 10

/** Calm, forgiving settings (the "calm" step of the scales tuner). */
const SETTINGS: Partial<TunerSettings> = {
  referenceA4Hz: 440,
  sensitivity: 1,
  clarityThreshold: 0.5,
  smoothingFrames: 12,
  confirmFrames: 4,
}

/** The violin's open strings, low to high. */
const STRINGS = [
  { name: 'G', midi: 55 },
  { name: 'D', midi: 62 },
  { name: 'A', midi: 69 },
  { name: 'E', midi: 76 },
]

function advice(cents: number | null, onString: boolean): string {
  if (cents == null) return 'Soita yhtä kieltä pitkään.'
  if (!onString) return 'Tämä ei ole avoin kieli.'
  if (Math.abs(cents) <= ACCURACY_CENTS) return 'Hyvä! Kieli on vireessä 🎉'
  return cents < 0 ? 'Liian matala: kiristä vähän' : 'Liian korkea: löysää vähän'
}

/** Violin tuner: open the mic, play a string, follow the needle. Tap a string to hear it. */
export function Viritin() {
  const go = useNavStore((s) => s.go)
  const pitch = useMicPitch(SETTINGS)
  const string = STRINGS.find((s) => s.midi === pitch.midi)
  const inTune = string != null && pitch.cents != null && Math.abs(pitch.cents) <= ACCURACY_CENTS
  const noteLetter = pitch.noteName?.replace(/-?\d+$/, '').replace('#', '♯') ?? '–'

  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col pb-8">
      <ScreenHeader title="Viritin" onBack={() => go('laulut')} />

      <section className="flex flex-1 flex-col items-center gap-4 px-4 pt-4">
        <TunerDial cents={pitch.cents} accuracyCents={ACCURACY_CENTS} />
        <div
          className={`font-display-fun -mt-4 text-8xl leading-none font-extrabold ${inTune ? 'text-green-600' : 'text-ink'}`}
        >
          {noteLetter}
        </div>
        <p className="h-8 text-center text-xl font-semibold" aria-live="polite">
          {pitch.listening ? advice(pitch.cents, string != null) : 'Avaa mikrofoni ja soita kieli.'}
        </p>
        {pitch.error && <p className="text-center text-red-700">Mikrofoni ei auennut. Salli mikrofoni selaimen asetuksista.</p>}

        <div className="grid w-full grid-cols-4 gap-2">
          {STRINGS.map((s) => (
            <button
              key={s.name}
              type="button"
              onClick={() => playNote(s.midi)}
              className={`font-display-fun h-20 rounded-2xl border-2 text-4xl font-extrabold ${
                string?.name === s.name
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
        <p className="text-center text-ink-muted">Napauta kieltä, niin kuulet oikean sävelen.</p>
      </section>

      <div className="px-4">
        <button
          type="button"
          onClick={() => (pitch.listening ? pitch.stop() : void pitch.start())}
          className={`font-display-fun min-h-20 w-full rounded-3xl border-4 border-control text-3xl font-extrabold text-white shadow-[0_6px_0_0_var(--color-control)] active:translate-y-1.5 active:shadow-none ${
            pitch.listening ? 'bg-ink' : 'bg-primary'
          }`}
        >
          {pitch.listening ? '■ Sulje mikrofoni' : '🎤 Avaa mikrofoni'}
        </button>
      </div>
    </div>
  )
}
