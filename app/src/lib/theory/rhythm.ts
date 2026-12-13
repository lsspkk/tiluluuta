/**
 * Syncopation by anticipation (the user, 2026-12-11: "what makes bass and the chords more
 * interesting is that sometimes it is syncopated"): a note that belongs on a strong beat comes an
 * 8th (or a 16th) early and the strong beat itself stays silent, the anticipation of Open Music
 * Theory's embellishing tones ([theory-omt-embellishing-tones](../../../../docs/web/theory-omt-embellishing-tones.txt))
 * applied to rhythm. Works on lane strings (lib/styles/fun.ts): one character per 16th, '.' a rest.
 * Pure.
 */

/**
 * The pattern with the notes on `beats` (0-based beats of the bar) moved `by` 16ths earlier, where
 * the earlier slot is free; a beat without a note, or with its earlier slot taken, stays.
 */
export function anticipate(steps: string, beats: number[], by = 2): string {
  const out = [...steps]
  for (const b of beats) {
    const k = b * 4
    const t = k - by
    if (k >= out.length || t < 0 || out[k] === '.' || out[t] !== '.') continue
    out[t] = out[k]
    out[k] = '.'
  }
  return out.join('')
}

/** The syncopated versions a bar offers: beat 3 early, and beats 2, 3 and 4 early (only new ones). */
export function syncopations(bar: string): { id: string; steps: string }[] {
  const out: { id: string; steps: string }[] = []
  for (const [id, beats] of [['synk3', [2]], ['synk', [1, 2, 3]]] as const) {
    const steps = anticipate(bar, [...beats])
    if (steps !== bar && !out.some((o) => o.steps === steps)) out.push({ id, steps })
  }
  return out
}
