/**
 * Dixie: two-beat trad jazz in 2/4 (Task 158; was jazz.ts's Dixie, the listening room's two-beat
 * candidate until the user chose it, 2026-12-20: "the two beat is superior quality").
 * Each role from players (the saved pages named at each part): the clarinet an obbligato from
 * rules, the tuba a two-feel, the piano an oom-pah with ragtime, the drums Baby Dodds's shimmy beat
 * with the press roll made by a tempo-timed echo (FunStyle.echo).
 */
import type { FunStyle, LanePattern, LineLane, PartLanes } from './fun'
import { FROM_MMA_V1, TASK100_REWRITE, type HistoryStep } from './history'
import { LEADS, endingPart, introOf, lane, withAlts } from './laneKit'
import { leadAlts } from './moves'
import type { Phrase } from './pick'

// ---------- The tuba: a two-beat line from the tuba players' rules ----------
// docs/web/dixie-tubaforum-basslines.txt (a tubist on 1920s–30s bands): "don't actually walk very
// often"; a step up or down only into a real passing chord; otherwise "repeat a pitch" or
// "arpeggiate", "neither over-the-top, nor some monotonous 1-5-1-5 thing"; four to the bar only on
// a chorus. docs/web/dixie-gurus-two-feel.txt: the two-feel is root and fifth, the third sometimes
// for the fifth, always the root where a chord starts, and varied each time a chord comes back.
// A 2/4 bar here is one beat of the two-beat (half of a 4/4 bar): a note on its first step is the
// "one" or the "three". Its letters: 1 root, 3 third, 5 fifth, d the octave up, < a half step under
// the next root, P a passing note into it.
// Lengths (genres.yaml dixie bass.length, Task 158 round 4: "tuba note length are now always the
// same and sound mechanical"): `_` holds a note through a step (a step is 1/4 beat). Two-feel notes
// long but separated (1.5–1.75 beats), the repeats varied; before a change lifted (1–1.5) so the
// new root speaks; four to the bar short and detached (0.5–0.75). Every situation has a few.
const TUBA = (v: number, busy: boolean) => {
  const four = busy ? 1 : 0.25 // four to the bar: the chorus's
  const pat = (id: string, steps: string, weight: number, held: boolean) => ({ id, steps, weight, mask: { held } })
  return withAlts(lane({ 1: v, 3: v - 8, 5: v - 6, d: v - 10, '<': v - 12, P: v - 12 }, '1_____..'), [
    // Staying on the chord: the root's partners, long, middle or lifted.
    pat('root-long', '1______.', 2, true),
    pat('fifth-long', '5______.', 2.5, true),
    pat('fifth-mid', '5_____..', 2, true),
    pat('third-mid', '3_____..', 1.5, true),
    pat('octave-lift', 'd___....', 1, true),
    pat('root-pickup', '1___..5_', 1, true),
    // Staying, four to the bar (the chorus): short and detached.
    pat('four-5', '1_..5_..', 2 * four, true),
    pat('four-oct', '1__.d__.', 1 * four, true),
    pat('four-repeat', '1_..1_..', 1 * four, true),
    // Going to the next chord: the root, lifted before the change …
    pat('root-in', '1_____..', 4, false),
    pat('root-in-lift', '1___....', 2.5, false),
    pat('root-in-long', '1______.', 1.5, false),
    // … or the pitch again or a chord tone, short (four to the bar) …
    pat('repeat', '1__.1_..', 1.5 * four, false),
    pat('arp-5', '1__.5_..', 1.5 * four, false),
    pat('arp-3', '1__.3_..', 1 * four, false),
    // … and rarely a step into the next root (the walk "not very often").
    pat('half-step', '1___..<_', 0.8, false),
    pat('passing', '1__.P__.', 0.5, false),
  ])
}

// ---------- The piano: the oom-pah, with a streak of ragtime ----------
// The tuba plays the "oom" on the beat; the piano answers the "pah" on the after-beat (the ragtime
// left hand: a bass note, then a chord, docs/web/dixie-syncopated-west-coast.txt: the West Coast
// pianist "with a decided streak of ragtime", "two-fisted", "rolling up and down the keyboard").
// In a 2/4 bar of 8 steps the after-beat is step 4. Now and then a ragtime push (the chord on an
// off-beat 16th), a rolling bar of 8ths at a phrase's end, the next chord pushed in early.
const PIANO = (x: number, busy: boolean) => {
  const r = busy ? 1.5 : 1
  return withAlts(lane({ x, g: x - 14, n: x - 4 }, 'g...x...'), [
    { id: 'oom-pah', steps: 'g...x...', weight: 8 },
    { id: 'pah', steps: '....x...', weight: 4 },
    { id: 'pah-push', steps: '....x.x.', weight: 2 * r },
    { id: 'rag-16th', steps: 'g..x..x.', weight: 1.5 * r },
    { id: 'rag-cake', steps: 'gx.x....', weight: 1 * r },
    { id: 'rolling', steps: 'x.x.x.x.', weight: 2 * r, mask: { phrase: ['last'] as Phrase[] } },
    { id: 'push-next', steps: 'g...x.n.', weight: 2, mask: { held: false } },
    ...leadAlts('g...n...', LEADS).map((p) => ({ ...p, weight: (p.weight ?? 1) * 0.4 })),
  ])
}

// ---------- The clarinet: an obbligato from rules ----------
// The front line (docs/web/dixie-closerwalk-threads.txt): the lead (cornet, here the child's
// melody) carries the tune; the clarinet is the second voice, the obbligato, an ornamental line
// above and around it. Behind a melody it leaves room where the melody starts and answers where the
// melody breathes. The rules (theory per role, not random notes):
//  - rhythm: cells of one 2/4 bar (8 steps of 16ths, swung): a long tone, quarters, 8ths, a pickup,
//    a 16th flurry; a rest is a cell too;
//  - pitch: chord tones (1 3 5 8) on the beats, scale steps (2 4 6) and neighbours between them, a
//    run that ends a half step under the next root (<) at a phrase's end;
//  - place in the phrase: first bars mostly rests and long tones (the melody's entry), middle bars
//    motion, the last bar an answer into the next chord; the chorus busier throughout.
// Every cell × every shape of its length is one pattern: about 150, so a minute rarely repeats.

/** Rhythm cells by note count. */
const CELLS: Record<number, string[]> = {
  0: ['........'],
  1: ['x.......', '....x...', '..x.....'],
  2: ['x...x...', 'x.....x.', '..x...x.', '....x.x.'],
  3: ['x.x.x...', '..x.x.x.', 'x...x.x.', 'x.x...x.'],
  4: ['x.x.x.x.'],
  5: ['x.x.x.xx', 'xxx.x.x.'],
}
/** Shapes by note count: chord tones on the strong notes, steps and neighbours between. */
const SHAPES: Record<number, string[]> = {
  0: [''],
  1: ['3', '5', '8', '6'],
  2: ['35', '53', '85', '58', '32', '56', '65', '83'],
  3: ['135', '358', '853', '531', '345', '543', '323', '565', '568', '865', '585'],
  4: ['1358', '8531', '3458', '5432', '3235', '5653', '1235', '5321', '3565', '8653'],
  5: ['13585', '86531', '34565', '54321', '12358'],
}
/** A phrase's last bar: an answer that steps into the next root from a half step under it. */
const ANSWERS: Record<number, string[]> = {
  3: ['53<', '85<', '65<'],
  4: ['865<', '135<', '543<', '358<'],
  5: ['8653<', '3458<'],
}
/** How much each length is wanted, by place in the phrase: verse (calm) or chorus (busy). */
const WANT: Record<'calm' | 'busy', Record<Phrase, number[]>> = {
  // note counts:      0    1    2    3    4    5
  // The A part: no one-note bars (a long tone whined, the user round 2b): short figures and rests.
  calm: { first: [3, 0, 1.5, 1.2, 0.3, 0], middle: [1.5, 0, 2, 2, 0.8, 0.3], last: [0.5, 0, 1, 1.5, 1, 0.5] },
  busy: { first: [1.2, 1.5, 2, 1.5, 0.8, 0.4], middle: [0.4, 0.8, 1.5, 2, 1.5, 1], last: [0, 0.3, 0.8, 1.5, 1.5, 1.2] },
}
const fill = (cell: string, shape: string) => {
  let k = 0
  return cell.replace(/x/g, () => shape[k++])
}

function obbligato(mood: 'calm' | 'busy'): LanePattern[] {
  const out: LanePattern[] = []
  for (const phrase of ['first', 'middle', 'last'] as Phrase[]) {
    for (const [n, cells] of Object.entries(CELLS)) {
      const shapes = SHAPES[Number(n)]
      const each = WANT[mood][phrase][Number(n)] / (cells.length * shapes.length)
      if (!each) continue
      for (const cell of cells) for (const shape of shapes) out.push({ id: `${phrase[0]}${n}-${cell.replace(/\./g, '-')}-${shape || 'rest'}`, steps: fill(cell, shape), weight: each * 10, mask: { phrase: [phrase] } })
    }
  }
  // The answers, only in a phrase's last bar, as much as the rest of that bar's patterns together.
  for (const [n, shapes] of Object.entries(ANSWERS)) {
    for (const cell of CELLS[Number(n)]) for (const shape of shapes) out.push({ id: `answer-${cell.replace(/\./g, '-')}-${shape}`, steps: fill(cell, shape), weight: (mood === 'busy' ? 12 : 9) / 20, mask: { phrase: ['last'] as Phrase[] } })
  }
  // Scaled so the biggest weight is 8: in the picker a 9 or more always wins (pick.ts).
  const top = Math.max(...out.map((x) => x.weight ?? 0))
  return out.map((x) => ({ ...x, weight: ((x.weight ?? 0) * 8) / top }))
}

const CLARINET = (v: number, mood: 'calm' | 'busy'): LineLane => ({
  inst: 'clarinet',
  // weight 0: the lane's own bar never plays, the rules' patterns decide.
  lane: { ...withAlts(lane({ 1: v, 2: v - 8, 3: v - 2, 4: v - 8, 5: v, 6: v - 6, 8: v + 2, '<': v - 6 }, 'x.......'), obbligato(mood)), weight: 0 },
  // The A part detached: every note 0.4 beat, the gaps silent ("just whining with long notes",
  // the user, round 2c). The chorus flows: each note rings 85 % of the way to the next.
  len: mood === 'calm' ? 0.4 : 0.5,
  ...(mood === 'busy' ? { articulation: { long: true, share: 0.85 } } : {}),
  // Round 2b moved it down (G3–F5) for a whine that was the old code version's held clarinet; the
  // user, having heard this one: "move clarinet up now". The A part D4–C6, the chorus F4–D6.
  register: mood === 'calm' ? { low: 62, top: 84 } : { low: 65, top: 86 },
  smooth: true,
})

// ---------- The drums: Baby Dodds's shimmy beat ----------
// docs/web/dixie-drums20s-baby-dodds.txt: "keeping a steady two or four to the bar on the bass drum,
// his left stick beats out all four on the snare while his right plays slurred press rolls on beats
// two and four, giving the otherwise crisp, march-like rhythm a smooth, louche element"; he started
// a roll on the backbeat and carried it to the next beat. He also played rims and woodblocks.
// The press roll is one accented snare stroke on the backbeat and a tempo-timed echo (the style's
// `echo`, the user's idea): a repeat every 32nd, each 0.72 as loud, so the roll fades out by the
// next downbeat and never stumbles. The beats' light strokes are on the rim, dry.
// A 2/4 bar is 8 steps of 16ths: beat 1 at step 0, beat 2 (the backbeat) at step 4.
const ECHO = { pieces: ['asnare'], beats: 1 / 8, feedback: 0.72, wet: 0.9 }
const DRUMS = (v: number, busy: boolean): PartLanes['drums'] => ({
  // a full roll, b a lighter one (its echo fades sooner: a shorter roll), c a soft stroke before
  // the roll (a double-stroke start). The engine also moves each roll's spacing and length a bit.
  asnare: withAlts(lane({ a: v, b: v - 9, c: v - 22 }, '....a...'), [
    { id: 'roll', steps: '....a...', weight: 5 },
    { id: 'light-roll', steps: '....b...', weight: 3 },
    { id: 'double-start', steps: '...ca...', weight: 1.5 },
    { id: 'late-roll', steps: '......a.', weight: 1 },
    { id: 'late-light', steps: '....c.b.', weight: 1 },
    ...(busy ? [{ id: 'both', steps: 'b...a...', weight: 2 }] : []),
  ]),
  rim: lane({ x: v - 30 }, 'x...x...'),
  akick: lane({ x: v - 16 }, busy ? 'x...x...' : 'x.......'),
})

const verse: PartLanes = {
  drums: DRUMS(58, false),
  bass: { inst: 'tuba', lane: TUBA(92, false), len: 1.6 },
  lines: [CLARINET(56, 'calm')],
  chords: [{ inst: 'piano', lane: PIANO(54, false), len: 0.25 }],
  pump: 0,
}
const chorus: PartLanes = {
  drums: { ...DRUMS(66, true), acrash: lane({ c: 62 }, 'c', '.', '.', '.') },
  bass: { inst: 'tuba', lane: TUBA(98, true), len: 1.6 },
  lines: [CLARINET(62, 'busy')],
  chords: [{ inst: 'piano', lane: PIANO(60, true), len: 0.25 }],
  pump: 0,
}


const HISTORY: HistoryStep[] = [
  FROM_MMA_V1,
  ...TASK100_REWRITE,
  { code: 'mix', date: '2026-12-20', task: 'Task 147', note: 'no brass: the piano plays its off-beat shouts as block chords an octave up' },
  { code: 'rewrite-web-book', date: '2026-12-20', task: 'Task 158',
    note: 'the clarinet an obbligato (rests where the melody enters, motion, answers into the next root) from rhythm cells x shapes; the tuba two-feel (root where a chord starts, fifth or third, rarely a walk, four to the bar on the chorus); the piano oom-pah with ragtime pushes; the drums Baby Dodds\'s shimmy beat, the press roll one stroke and a tempo-timed echo',
    sources: ['docs/web/dixie-closerwalk-threads.txt', 'docs/web/dixie-drums20s-baby-dodds.txt', 'docs/web/dixie-tubaforum-basslines.txt', 'docs/web/dixie-gurus-two-feel.txt', 'docs/web/dixie-syncopated-west-coast.txt', 'docs/web/lic-vsco2-ce-versilian.txt'] },
  { code: 'human-ear', date: '2026-12-20', task: 'Task 158', note: 'the user chose the two-beat version over the code one in the listening room: "the two beat is superior quality"; the clarinet moved back up' },
  { code: 'human-edit', date: '2026-12-20', task: 'Task 158', note: 'the tuba: note lengths by a breathing rule (genres.yaml dixie bass.length), a few patterns for staying on a chord and for going to the next; the press roll varied' },
]

export const DIXIE: FunStyle = {
  id: 'dixie',
  history: HISTORY,
  time: '2/4',
  bpm: 176,
  voicing: 'seventh',
  swing8: 0.6,
  syncopate: false,
  echo: ECHO,
  human: { vol: 0.05, skip: 0, time: 0.01 },
  parts: {
    intro: introOf(verse, ['akick'], true),
    verse,
    chorus,
    c: verse,
    d: chorus,
    // The ending: the band's last chord, the clarinet one short note on it (no held high tone).
    ending: endingPart('akick', 'acrash', verse.bass, [{ inst: 'piano', lane: lane({ x: 70 }, 'x'), len: 2 }, { inst: 'clarinet', lane: lane({ t: 52 }, 't'), len: 1 }], 2),
  },
}
