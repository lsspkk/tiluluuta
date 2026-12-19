/**
 * An acoustic instrument's voice from one recorded take (Task 124): what a sampler does so that
 * one sample per note does not sound plastic (docs/research/folk-patterns.md § 3d):
 *  - brightness follows strength: a soft note through a low-pass filter, darker the softer
 *    ("velocity data ... a low-pass filter too", [snd-sos-virtual-instruments]); a softer pick is
 *    darker (the Meta set's layers differ by attack brightness, not level, [snd-meta-steel-guitar-readme]);
 *  - a tiny random pitch per note, the round-robin substitute for a single take
 *    ("a tiny amount of random pitch-shift to successive samples", [snd-sos-virtual-instruments]);
 *  - a hard hit on a low string goes a little sharp, then settles ("the pitch of especially the
 *    lower strings also increases with higher playing velocity", [snd-sos-sampling-acoustic-guitar]);
 *  - the strings spread a little across the stereo field, the guitar "wraps around" the mix
 *    (two mic spots, [snd-sos-sampling-acoustic-guitar]).
 * Pure: plain numbers; lib/audio/funBand.ts builds the nodes. The test page /guitar-lab.html
 * (dev server only) turns each part on and off.
 */

export interface Acoustic {
  /** The velocity (0..1) the recording was played at: above it no filter. */
  refVel: number
  /** The low-pass cutoff at velocity 0 (Hz); it opens to fully at refVel. */
  darkHz: number
  /** Random pitch per note, ± cents. */
  cents: number
  /** A hard low note's sharp start, cents, settling in `settle` seconds. */
  sharp: number
  settle: number
  /** The stereo spread: pan per semitone from the middle note `centre`, at most ±`width`. */
  centre: number
  width: number
}

/** The instruments with an acoustic voice, by sample name. */
export const ACOUSTIC: Record<string, Acoustic> = {
  // The Meta steel guitar's medium layer (Task 120): our pattern velocities for it are 40–75.
  // darkHz and cents by ear in the guitar lab (the user, 2026-12-19, Task 133).
  steelgtr: { refVel: 0.55, darkHz: 1300, cents: 3, sharp: 7, settle: 0.08, centre: 55, width: 0.35 },
}

/**
 * Which parts are on (the test page turns them off one by one). Task 128, from guitar software
 * (docs/web/snd-ample-guitar-manual.txt § 4.4–4.6): `stroke` keeps the pick's stroke (the sample
 * from its start, the note moved earlier by it: "otherwise it will sound like piano"); `noise` a
 * short pick scrape per string; the arranger's `sympathetic` (unstruck strings ring along) and
 * `damp` (light strums muted short) are in lib/theory/guitar.ts strumModel.
 */
export const acousticOn = { filter: true, cents: true, sharp: true, pan: true, stroke: true, noise: true, keytrack: true }

/** The pick's scrape: a band of noise this loud against the note, this long (seconds). */
export const PICK_NOISE = { level: 0.22, hz: 3200, q: 0.9, len: 0.025 } // level by ear in the lab (Task 133)

export interface Voice {
  /** Low-pass cutoff in Hz, or null for none. */
  cutoff: number | null
  /** Pitch offset at the start and at rest, cents. */
  startCents: number
  restCents: number
  settle: number
  /** Stereo pan −1..1. */
  pan: number
}

/** The voice of one note: `vel` 0..1, `rnd` a random number 0..1. */
export function voiceOf(a: Acoustic, midi: number, vel: number, rnd: number): Voice {
  const on = acousticOn
  const share = Math.min(1, vel / a.refVel)
  // Exponential in frequency, as the ear hears it: darkHz at 0, 18 kHz at the reference.
  // Key tracking (Task 129, the user: "the high strings are lacking something"): the cutoff rises
  // with pitch, an octave per octave above E2, so a soft high string keeps its sparkle.
  const track = on.keytrack ? 2 ** Math.max(0, (midi - 40) / 12) : 1
  const cutoff = on.filter && share < 1 ? Math.min(20000, a.darkHz * track * (18000 / a.darkHz) ** share) : null
  const rest = on.cents ? (rnd * 2 - 1) * a.cents : 0
  const hard = Math.max(0, (vel - a.refVel) / (1 - a.refVel))
  const low = Math.max(0, Math.min(1, (52 - midi) / 12))
  const start = rest + (on.sharp ? a.sharp * hard * low : 0)
  const pan = on.pan ? Math.max(-a.width, Math.min(a.width, ((midi - a.centre) / 24) * a.width * 2)) : 0
  return { cutoff, startCents: start, restCents: rest, settle: a.settle, pan }
}
