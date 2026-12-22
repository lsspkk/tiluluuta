/**
 * The listening room's test songs (dev only). A bar is one chord, or a list of chords spread
 * evenly over it (two in 4/4: one every 2 beats; four: one every beat). A song with B plays A B,
 * one without plays A twice. A demo or short song (with an intro) plays the whole form: intro A B A ending.
 */
import type { Quality } from '../lib/theory/chords'
import type { Mode } from '../lib/theory/key'

/** Root, kind, and a slash bass note (Task 97). */
export type TestChord = [number, Quality, number?]
export type TestBar = TestChord | TestChord[]

export interface TestSong {
  tonic: number
  mode: Mode
  A: TestBar[]
  B?: TestBar[]
  /** A demo song's frame: the intro and the ending (Loppu). */
  intro?: TestBar[]
  end?: TestBar[]
}

/** The chords of a test bar, each with the beat it starts on. */
export function barChords(bar: TestBar, meter: number): { beat: number; chord: TestChord }[] {
  const list = typeof bar[0] === 'number' ? [bar as TestChord] : (bar as TestChord[])
  return list.map((chord, k) => ({ beat: Math.floor((k * meter) / list.length), chord }))
}

export const QUICK = 'Quick changes (C major): A 4 bars, B 4 bars, a chord every 2 beats or every beat'
export const SLOW = 'Slow changes (A minor): 16 bars, each chord held 4 bars'
export const DEMO_MAJOR = 'Demo, major (G): G Em C D | C D G Em'
export const DEMO_MINOR = 'Demo, minor (A minor): Am F C G | Dm G C E'
/** The Compare tab's songs: short, the whole form, so versions are told apart quickly. */
export const DEMOS = [DEMO_MAJOR, DEMO_MINOR]
/**
 * Short songs to switch between (Task 156, the user 2026-12-20: "easy to switch for some short
 * chord change/songs patterns. i'm getting bored with same pattern"): well-known progressions,
 * generic, no song copied, each in a key of its own, each with an intro, A, B and an ending.
 */
export const SHORTS = [
  'I–V–vi–IV (D): D A Bm G | G A Bm A',
  'vi–IV–I–V (F): Dm B♭ F C | B♭ C Dm C',
  'I–vi–IV–V, the 50s (B♭): B♭ Gm E♭ F | E♭ F B♭ Gm',
  '12-bar blues (E)',
  'ii–V–I in an 8-bar tune (E♭)',
  'Am G F E, the Spanish line (A minor)',
  'i–VI–III–VII, minor pop (C♯ minor)',
  'I–♭VII–IV, rock (A): A G D A | D G A A',
  'Two-chord vamp (C): Fmaj7 Em7 | Dm7 Em7 Fmaj7 G7',
  'Waltz changes (A♭): A♭ D♭ E♭7 A♭ | Fm D♭ E♭7 A♭',
]
export const CHART = 'Chart chords (C major): 9, 13, 6/9, m7♭5, 7♭9, sus2, slash basses'

export const SONGS: Record<string, TestSong> = {
  // The Compare tab's demos (2026-12-20): intro 2, A 4, B 4, A, ending 2 bars.
  [DEMO_MAJOR]: {
    tonic: 7, mode: 'major',
    intro: [[7, 'maj'], [2, 'maj']],
    A: [[7, 'maj'], [4, 'min'], [0, 'maj'], [2, 'maj']],
    B: [[0, 'maj'], [2, 'maj'], [7, 'maj'], [4, 'min']],
    end: [[2, 'maj'], [7, 'maj']],
  },
  [DEMO_MINOR]: {
    tonic: 9, mode: 'minor',
    intro: [[9, 'min'], [4, 'maj']],
    A: [[9, 'min'], [5, 'maj'], [0, 'maj'], [7, 'maj']],
    B: [[2, 'min'], [7, 'maj'], [0, 'maj'], [4, 'maj']],
    end: [[4, 'maj'], [9, 'min']],
  },
  // Task 137: every refinement is heard on these two. Quick: a ii–V in every bar pair, the I–vi–ii–V
  // turnaround a chord a beat, a secondary dominant (A7 → Dm). Slow: a pattern's variation over a long chord.
  // Task 156's short songs.
  [SHORTS[0]]: { tonic: 2, mode: 'major', intro: [[2, 'maj'], [9, 'maj']], A: [[2, 'maj'], [9, 'maj'], [11, 'min'], [7, 'maj']], B: [[7, 'maj'], [9, 'maj'], [11, 'min'], [9, 'maj']], end: [[9, 'maj'], [2, 'maj']] },
  [SHORTS[1]]: { tonic: 5, mode: 'major', intro: [[2, 'min'], [0, 'maj']], A: [[2, 'min'], [10, 'maj'], [5, 'maj'], [0, 'maj']], B: [[10, 'maj'], [0, 'maj'], [2, 'min'], [0, 'maj']], end: [[0, 'maj'], [5, 'maj']] },
  [SHORTS[2]]: { tonic: 10, mode: 'major', intro: [[10, 'maj'], [5, 'maj']], A: [[10, 'maj'], [7, 'min'], [3, 'maj'], [5, 'maj']], B: [[3, 'maj'], [5, 'maj'], [10, 'maj'], [7, 'min']], end: [[5, 'maj'], [10, 'maj']] },
  [SHORTS[3]]: {
    tonic: 4, mode: 'major',
    intro: [[4, '7'], [11, '7']],
    // A with the quick change to IV in bar 2, B the plain one.
    A: [[4, '7'], [9, '7'], [4, '7'], [4, '7'], [9, '7'], [9, '7'], [4, '7'], [4, '7'], [11, '7'], [9, '7'], [4, '7'], [11, '7']],
    B: [[4, '7'], [4, '7'], [4, '7'], [4, '7'], [9, '7'], [9, '7'], [4, '7'], [4, '7'], [11, '7'], [9, '7'], [4, '7'], [11, '7']],
    end: [[11, '7'], [4, '7']],
  },
  [SHORTS[4]]: {
    tonic: 3, mode: 'major',
    intro: [[5, 'm7'], [10, '7']],
    A: [[3, 'maj7'], [0, 'm7'], [5, 'm7'], [10, '7'], [7, 'm7'], [0, '7'], [5, 'm7'], [10, '7']],
    B: [[8, 'maj7'], [1, '7'], [3, 'maj7'], [0, 'm7'], [5, 'm7'], [10, '7'], [3, 'maj7'], [[5, 'm7'], [10, '7']]],
    end: [[[5, 'm7'], [10, '7']], [3, 'maj7']],
  },
  [SHORTS[5]]: { tonic: 9, mode: 'minor', intro: [[9, 'min'], [4, 'maj']], A: [[9, 'min'], [7, 'maj'], [5, 'maj'], [4, 'maj']], B: [[2, 'min'], [9, 'min'], [5, 'maj'], [4, 'maj']], end: [[4, 'maj'], [9, 'min']] },
  [SHORTS[6]]: { tonic: 1, mode: 'minor', intro: [[1, 'min'], [11, 'maj']], A: [[1, 'min'], [9, 'maj'], [4, 'maj'], [11, 'maj']], B: [[9, 'maj'], [4, 'maj'], [11, 'maj'], [1, 'min']], end: [[11, 'maj'], [1, 'min']] },
  [SHORTS[7]]: { tonic: 9, mode: 'major', intro: [[9, 'maj'], [7, 'maj']], A: [[9, 'maj'], [7, 'maj'], [2, 'maj'], [9, 'maj']], B: [[2, 'maj'], [7, 'maj'], [9, 'maj'], [9, 'maj']], end: [[7, 'maj'], [9, 'maj']] },
  [SHORTS[8]]: { tonic: 0, mode: 'major', intro: [[5, 'maj7'], [4, 'm7']], A: [[5, 'maj7'], [4, 'm7'], [5, 'maj7'], [4, 'm7']], B: [[2, 'm7'], [4, 'm7'], [5, 'maj7'], [7, '7']], end: [[5, 'maj7'], [0, 'maj7']] },
  [SHORTS[9]]: { tonic: 8, mode: 'major', intro: [[8, 'maj'], [3, '7']], A: [[8, 'maj'], [1, 'maj'], [3, '7'], [8, 'maj']], B: [[5, 'min'], [1, 'maj'], [3, '7'], [8, 'maj']], end: [[3, '7'], [8, 'maj']] },
  [QUICK]: {
    tonic: 0, mode: 'major',
    A: [[[0, 'maj7'], [9, 'm7']], [[2, 'm7'], [7, '7']], [[0, 'maj7'], [9, '7']], [[2, 'm7'], [7, '7']]],
    B: [[5, 'maj7'], [[4, 'm7'], [9, '7']], [[0, 'maj'], [9, 'min'], [2, 'm7'], [7, '7']], [[2, 'm7'], [7, '7']]],
  },
  // Task 97: the chart kinds (Task 96) and slash chords, every style over them. A: a descending
  // slash line (C, C/H, Am, Am/G) and a 6/9; B: the minor ii–V (m7♭5, 7♭9), sus2, 9 and 13.
  [CHART]: {
    tonic: 0, mode: 'major',
    A: [[[0, 'maj'], [0, 'maj', 11]], [[9, 'min'], [9, 'min', 7]], [[5, 'maj9'], [5, 'm6']], [[0, '69', 7], [7, '13']]],
    B: [[[11, 'm7b5'], [4, '7b9']], [9, 'm9'], [[5, 'sus2'], [7, '7sus4']], [[2, '9'], [7, '13']]],
  },
  [SLOW]: {
    tonic: 9, mode: 'minor',
    A: [[9, 'min'], [9, 'min'], [9, 'min'], [9, 'min'], [5, 'maj'], [5, 'maj'], [5, 'maj'], [5, 'maj']],
    B: [[0, 'maj'], [0, 'maj'], [0, 'maj'], [0, 'maj'], [7, 'maj'], [7, 'maj'], [7, 'maj'], [7, 'maj']],
  },
  'A minor: Am Dm E Am Am Dm E Am': { tonic: 9, mode: 'minor', A: [[9, 'min'], [2, 'min'], [4, 'maj'], [9, 'min'], [9, 'min'], [2, 'min'], [4, 'maj'], [9, 'min']] },
  'C minor: Cm Fm G Cm Bb Eb Ab G': { tonic: 0, mode: 'minor', A: [[0, 'min'], [5, 'min'], [7, 'maj'], [0, 'min'], [10, 'maj'], [3, 'maj'], [8, 'maj'], [7, 'maj']] },
  'D major: D G A D Bm G A D': { tonic: 2, mode: 'major', A: [[2, 'maj'], [7, 'maj'], [9, 'maj'], [2, 'maj'], [11, 'min'], [7, 'maj'], [9, 'maj'], [2, 'maj']] },
  'C major pop, A + B: C G Am F | F G Em Am': {
    tonic: 0, mode: 'major',
    A: [[0, 'maj'], [7, 'maj'], [9, 'min'], [5, 'maj'], [0, 'maj'], [7, 'maj'], [9, 'min'], [5, 'maj']],
    B: [[5, 'maj'], [7, 'maj'], [4, 'min'], [9, 'min'], [5, 'maj'], [7, 'maj'], [0, 'maj'], [7, 'maj']],
  },
}
