/**
 * A style's history (Task 100, the user 2026-12-13: "a history of it ... formal codes and
 * descriptions ... the origin recorded, the style of refinement that was done"): a list of dated
 * steps, oldest first. The first step says how the style began (an origin code), every later one
 * what was done to it (a work code). The codes and their descriptions are listed here and in
 * docs/patterns/style-history.md, with every style's history. Pure data.
 */

export type HistoryKind = 'origin' | 'work'

/** Every code with its kind and what it means. Add a code here (and in the doc), never reuse one. */
export const HISTORY_CODES = {
  // How a style began: the first step.
  'from-mma': { kind: 'origin', say: "Converted from a groove of MMA's style library (Musical MIDI Accompaniment, GPL-2.0-or-later) by scripts/mma-groove.mjs, as MMA plays it." },
  'from-card': { kind: 'origin', say: 'Written by us from a one-bar pattern card of our own (docs/patterns/recommended.md).' },
  'written-research': { kind: 'origin', say: 'Written by us from research saved before it was written (docs/research, docs/web).' },
  'written-quick': { kind: 'origin', say: 'Written by us without research behind it: a first take.' },
  'generated': { kind: 'origin', say: 'Made by the variation generator from the theory book (lib/studio/generate.ts).' },
  // What was done to it later.
  'rewrite-web-book': { kind: 'work', say: "Rewritten from new web research (saved in docs/web) together with the theory book's rules (docs/theory-book)." },
  'rewrite-book': { kind: 'work', say: "Rewritten from the theory book's rules alone, without new web research." },
  'real-playing': { kind: 'work', say: "Phrases real musicians played, kept whole and held through the part: one drummer's groove (Groove MIDI Dataset) or one pianist's rhythm (POP909) per part, picked by the style's spec (the M19 method, docs/patterns/style-method.md)." },
  'measured': { kind: 'work', say: 'Patterns taken from measured data: real drummers (Groove MIDI Dataset), real pianists (POP909) or bass players, as the theory book lists them.' },
  'compared': { kind: 'work', say: "Compared with good sources (a transcription, a teacher's lesson, another program's style of the genre) and corrected where it differed." },
  'variations': { kind: 'work', say: 'Alternatives and moves into the chord changes added, so a repeated part varies (lib/styles/moves.ts, pick.ts).' },
  'human-ear': { kind: 'work', say: 'The human listened on the phone and kept, picked or dropped options by ear.' },
  'human-edit': { kind: 'work', say: 'The human changed the pattern by hand (the workbench, the style studio) or asked for a change.' },
  'studio-scored': { kind: 'work', say: "Scored in the style studio; the picks became the style's library." },
  'mix': { kind: 'work', say: "The sound changed: the instruments, their levels or the samples' effects." },
  'scored': { kind: 'work', say: "Variation weights from scores against human-made patterns (MMA, Impro-Visor, Groove MIDI, POP909) and the theory book's points, small found variations added, a pattern tiring after it played (lib/styles/score, Task 144)." },
} as const satisfies Record<string, { kind: HistoryKind; say: string }>

export type HistoryCode = keyof typeof HISTORY_CODES

export interface HistoryStep {
  code: HistoryCode
  /** When, YYYY-MM-DD (the day the work was accepted when the build day isn't known). */
  date: string
  /** The task (or release) it was done in. */
  task: string
  /** What exactly, in a few words. */
  note?: string
  /** The research behind it: docs paths. */
  sources?: string[]
}

export const kindOf = (code: HistoryCode): HistoryKind => HISTORY_CODES[code].kind

/** A history is valid when it starts with one origin step and every later step is work. */
export function isValidHistory(history: readonly HistoryStep[]): boolean {
  return history.length > 0 && kindOf(history[0].code) === 'origin' && history.slice(1).every((s) => kindOf(s.code) === 'work')
}

// ---------- steps many styles share ----------

/** The MMA grooves of version 1.0 (Pop … Dixie) and of the 6/8 task. */
export const FROM_MMA_V1: HistoryStep = { code: 'from-mma', date: '2026-12-07', task: 'v1.0', note: 'the groove named in docs/patterns/sources.md' }
export const FROM_MMA_68: HistoryStep = { code: 'from-mma', date: '2026-12-13', task: 'Task 37', note: 'the 6/8 grooves (accepted 2026-12-13)' }

/** Task 100's rewrite: the genre rules from saved pages, the drummers' bars, and the alternatives. */
export const TASK100_REWRITE: HistoryStep[] = [
  { code: 'rewrite-web-book', date: '2026-12-13', task: 'Task 100', note: 'rewritten as a lane style from the genre rules', sources: ['docs/theory-book/genres.yaml'] },
  { code: 'measured', date: '2026-12-13', task: 'Task 100', note: "drums from the drummers' bars of its family", sources: ['docs/theory-book/drums.yaml', 'scripts/gmd-patterns.mjs'] },
  { code: 'variations', date: '2026-12-13', task: 'Task 100', note: 'alternatives per lane, moves and voice-leading leads into each change' },
  { code: 'mix', date: '2026-12-13', task: 'Task 100', note: 'now on the lane band; new tuba, accordion, clarinet, nylon and drive guitars where the genre needs them' },
]

/** Task 106: the pop family's drums are real drummers' held grooves (lib/styles/popDrums.gen.ts). */
export const TASK106_DRUMS: HistoryStep = {
  code: 'real-playing', date: '2026-12-15', task: 'Task 106', note: "verse and chorus drums are one drummer's held 2-bar grooves",
  sources: ['docs/research/styles/pop.yaml', 'scripts/gmd-phrases.mjs'],
}

/** Task 107: the pop family's piano is a real pianist's held phrases (lib/styles/popPiano.gen.ts). */
export const TASK107_PIANO: HistoryStep = {
  code: 'real-playing', date: '2026-12-15', task: 'Task 107', note: "the piano plays one POP909 pianist's held 2-bar rhythms, verse and chorus",
  sources: ['scripts/pop909-phrases.mjs'],
}

/** Task 108: the pop family's bass is the pianist's left hand locked with the drummer's kick. */
export const TASK108_BASS: HistoryStep = {
  code: 'real-playing', date: '2026-12-15', task: 'Task 108', note: "the bass plays the POP909 pianist's left hand, locked with the drummer's kick",
  sources: ['scripts/pop909-phrases.mjs', 'docs/research/styles/pop.yaml'],
}
export const TASK119_POLSKA_DRONE: HistoryStep = {
  code: 'human-edit', date: '2026-12-19', task: 'Task 119',
  note: "the user: the guitar should play like Roger Tallroth (Väsen); drone sections (the key's 1 and 5 under the chords, about one A or B part in five), the accordion's old-time komp (2 light, 3 strong), the mandolin's double stops instead of running 16ths",
  sources: ['docs/research/folk-patterns.md', 'docs/theory-book/harmony.yaml', 'docs/web/polska-wmc-vasen-drone.txt', 'docs/web/polska-gupea-gammeldans-thesis.txt', 'docs/web/nfolk-centria-tune-to-togetherness.txt', 'docs/web/polska-mandozine-double-stops.txt'],
}

export const TASK120_POLSKA_SOUND: HistoryStep = {
  code: 'human-edit', date: '2026-12-19', task: 'Task 120',
  note: "the user: the guitar and accordion sounded mechanical; recorded samples (steel guitar, Hohner accordion), half the measured uneven polska beats, a player's small timing and loudness unevenness, a strummed ringing guitar, a drone intro with the bass on the drone root",
  sources: ['docs/web/snd-meta-steel-guitar-readme.txt', 'docs/web/snd-freepats-accordion.txt', 'docs/web/nfolk-4tu-melodic-beat-data.txt', 'docs/web/snd-sos-mix-eastern-folk.txt', 'docs/web/snd-samplefocus-naturally-played.txt'],
}

export const TASK113_POP_BASS: HistoryStep = {
  code: 'human-edit', date: '2026-12-19', task: 'Task 113',
  note: "the user's listening notes: Pop's verse bass as rolled 2010s riffs (tresillo, shifted pulse, the fifth into the next chord), a long intro bass",
  sources: ['docs/web/pop-omt-rhythm-meter.txt', 'docs/web/bass-attack-5-synth-tips.txt'],
}

export const TASK135_WALTZ: HistoryStep = {
  code: 'human-edit', date: '2026-12-19', task: 'Task 135',
  note: "the user: the waltzes are too edgy, a waltz is not just one two three; the uneven Viennese beats (short-long-medium, beat 2 early), light spice now and then (an upbeat into 1, the 3 left out, a broken chord); Pelimannivalssi on the guitar",
  sources: ['docs/theory-book/feel.yaml', 'docs/web/waltz-yang-blue-danube-timing.txt', 'docs/web/waltz-acousticguitar-alternating-bass.txt'],
}

export const TASK127_IRISH_GUITAR: HistoryStep = {
  code: 'human-edit', date: '2026-12-19', task: 'Task 127',
  note: "the user: the Irish backing guitar's rhythm into Polkka, Sottiisi and Jenkka (no DADGAD); a guitar with shapes and the measured strum; Polkka and Jenkka the 123-123-123-123-12-12 polka accents, Sottiisi the reel's running 8ths accented on 2 and 4",
  sources: ['docs/web/folk-peghead-irish-polka.txt', 'docs/web/folk-peghead-irish-reel.txt'],
}
