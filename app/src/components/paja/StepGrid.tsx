interface StepGridProps {
  /** One character per 16th ("." a rest); a one-character lane is a whole bar. */
  steps: string
  /** The letters a tap cycles through, after the rest. */
  letters: string[]
  onChange: (steps: string) => void
}

/** Two beats a row so cells stay 44 px wide on a phone (ux-patterns §4 Kuviopaja). */
const PER_ROW = 8

/** The step grid of one pattern: a tap cycles the step's letter (rest → each letter → rest). */
export function StepGrid({ steps, letters, onChange }: StepGridProps) {
  const cycle = ['.', ...letters]
  const tap = (k: number) => {
    const next = cycle[(cycle.indexOf(steps[k]) + 1) % cycle.length]
    onChange(steps.slice(0, k) + next + steps.slice(k + 1))
  }
  const rows = Array.from({ length: Math.ceil(steps.length / PER_ROW) }, (_, r) => r * PER_ROW)
  return (
    <div className="flex flex-col gap-1.5">
      {rows.map((from) => (
        <div key={from} className="flex gap-1.5">
          {[0, 4].map((beat) => (
            <div key={beat} className="flex flex-1 gap-0.5">
              {Array.from({ length: 4 }, (_, i) => from + beat + i)
                .filter((k) => k < steps.length)
                .map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => tap(k)}
                    aria-label={`${k + 1}: ${steps[k]}`}
                    className={`h-11 flex-1 rounded-md text-base font-bold active:translate-y-px ${
                      steps[k] === '.' ? 'bg-primary/10 text-ink-muted' : 'bg-primary text-white'
                    }`}
                  >
                    {steps[k] === '.' ? '' : steps[k]}
                  </button>
                ))}
            </div>
          ))}
        </div>
      ))}
    </div>
  )
}
