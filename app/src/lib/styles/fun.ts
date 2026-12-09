/**
 * The Dancepop styles (Tasks 52, 53): Disko-pop, Euroviisu, Synthpop and Future bass, played on
 * the dance band (lib/audio/funBand.ts). Written by us (GPL-3.0-or-later) as the user heard and
 * picked them on the listening bench (app/demo/fun.html, 2026-12-09); where each groove comes from:
 * docs/research/fun-patterns.md § 6 and § 7, docs/patterns/sources.md.
 *
 * Lanes are written as one string per bar, a character per 16th: '.' is a rest, every other letter
 * looks up its velocity in the lane's table. A lane with fewer bars repeats.
 * Bass letters: 1 root, 8 octave, 7 the minor 7th under the octave, 5 fifth, 3 third, d a dead
 * note (very short, quiet octave), p the next chord's root pushed in early.
 * Chord letters: x the chord, n the next chord pushed in early, h the chord held, a one note of the
 * voicing (cycling up), t the top note only.
 */
import type { VoicingKind } from '../theory/voicing'
import type { DrumName, Groove, GrooveNote, GrooveTrack, Variants } from './groove'

interface Lane { bars: string[]; vel: Record<string, number> }
const lane = (vel: Record<string, number>, ...bars: string[]): Lane => ({ bars, vel })

interface BassLane { inst: string; lane: Lane; len: number }
interface ChordLane { inst: string; lane: Lane; len: number; voicing?: VoicingKind; top?: number; octave?: number }
interface PartLanes {
  drums: Partial<Record<FunDrum, Lane>>
  bass?: BassLane
  chords: ChordLane[]
  pump: number
}

/** The dance kit's samples (app/public/sounds/fun/drums). */
type FunDrum = 'kick' | 'clap' | 'snare' | 'hat' | 'hatOpen' | 'shaker' | 'crash'

export interface FunStyle {
  id: 'diskopop' | 'euroviisu' | 'synthpop' | 'futurebass'
  /** The tempo the style was made for (the bench's tempo; not set on the song yet). */
  bpm: number
  voicing: VoicingKind
  /** The long 808 kick (Euroviisu). */
  longKick?: boolean
  parts: Record<'intro' | 'verse' | 'chorus' | 'build' | 'ending', PartLanes>
}

const FOUR = (v: number) => lane({ x: v }, 'x...x...x...x...')
const BUILD_DRUMS: PartLanes['drums'] = {
  snare: lane({ 1: 55, 2: 62, 3: 70, 4: 78, 5: 86, 6: 94, 7: 102, 8: 110 }, '1...2...3.4.5678'),
  clap: lane({ x: 95 }, '............xxxx'),
}
const CRASH = lane({ c: 100 }, 'c', '.')

/** Intro, build and ending from a style's verse, for styles that don't write their own. */
function frame(verse: PartLanes, held: ChordLane, bass?: BassLane): Pick<FunStyle['parts'], 'intro' | 'build' | 'ending'> {
  const { kick: _kick, ...introDrums } = verse.drums
  void _kick
  return {
    intro: { drums: introDrums, chords: [{ ...held, lane: lane({ h: 50 }, 'h') }], pump: 0 },
    build: { drums: BUILD_DRUMS, chords: [{ ...held, lane: lane({ h: 60 }, 'h') }], pump: 0 },
    ending: {
      drums: { kick: lane({ x: 118 }, 'x'), clap: lane({ x: 100 }, 'x'), crash: lane({ c: 110 }, 'c') },
      bass: bass ? { ...bass, lane: lane({ 1: 110 }, '1'), len: 2 } : undefined,
      chords: [{ ...held, lane: lane({ h: 70 }, 'h'), len: 3 }],
      pump: 0,
    },
  }
}

const DISKO: FunStyle = {
  id: 'diskopop',
  bpm: 116,
  voicing: 'seventh',
  parts: {
    intro: {
      drums: { kick: FOUR(95), hat: lane({ x: 40, a: 70, g: 25 }, 'xgagxgagxgagxgag') },
      bass: { inst: 'bass', lane: lane({ 1: 100, 8: 85, 7: 85, d: 40, p: 95 }, '................', '1..8.18.1..8.78p'), len: 0.22 },
      chords: [{ inst: 'strings', lane: lane({ h: 55 }, 'h'), len: 3.9 }],
      pump: 0.15,
    },
    verse: {
      drums: {
        kick: FOUR(108),
        clap: lane({ x: 95 }, '....x.......x...'),
        snare: lane({ x: 70, g: 32 }, '....x..g....x...', '....x..g....x..g'),
        hat: lane({ x: 45, a: 80, g: 28 }, 'xgagxgagxgagxgag'),
      },
      bass: { inst: 'bass', lane: lane({ 1: 110, 8: 92, 7: 88, 5: 85, d: 38, p: 100 }, '1.d8.18.1.d87.8p', '.d18.18.1.58d78p'), len: 0.22 },
      chords: [
        { inst: 'guitar', lane: lane({ x: 55, a: 85, n: 80 }, 'x.xa.xa.x.xa.x.n'), len: 0.12, top: 2, octave: 12 },
        { inst: 'epiano', lane: lane({ x: 80, n: 85 }, '......x........n'), len: 0.5 },
      ],
      pump: 0.2,
    },
    chorus: {
      drums: {
        kick: FOUR(115),
        clap: lane({ x: 108 }, '....x.......x...'),
        snare: lane({ x: 80, g: 35 }, '....x..g....x..g'),
        hat: lane({ x: 45, g: 28 }, 'xg.gxg.gxg.gxg.g'),
        hatOpen: lane({ o: 95 }, '..o...o...o...o.'),
        shaker: lane({ a: 60, x: 38 }, 'axaxaxaxaxaxaxax'),
        crash: CRASH,
      },
      bass: { inst: 'bass', lane: lane({ 1: 115, 8: 100, 7: 92, 5: 90, d: 40, p: 105 }, '1.d8.18.1d887.8p', '.d18.18.1.58d78p'), len: 0.22 },
      chords: [
        { inst: 'guitar', lane: lane({ x: 55, a: 85, n: 80 }, 'x.xa.xa.x.xa.x.n'), len: 0.12, top: 2, octave: 12 },
        { inst: 'strings', lane: lane({ x: 85 }, 'x'), len: 1.2, octave: 12 },
        { inst: 'strings', lane: lane({ h: 48 }, 'h'), len: 3.9 },
        { inst: 'brass', lane: lane({ x: 100, n: 105 }, '......x........n', '..x...x.........'), len: 0.25 },
      ],
      pump: 0.3,
    },
    build: { drums: BUILD_DRUMS, chords: [{ inst: 'strings', lane: lane({ h: 60 }, 'h'), len: 3.9 }], pump: 0 },
    ending: {
      drums: { kick: lane({ x: 115 }, 'x'), clap: lane({ x: 100 }, 'x'), crash: lane({ c: 110 }, 'c') },
      bass: { inst: 'bass', lane: lane({ 1: 110 }, '1'), len: 2 },
      chords: [{ inst: 'strings', lane: lane({ h: 70 }, 'h'), len: 3 }, { inst: 'brass', lane: lane({ x: 110 }, 'x'), len: 0.5 }],
      pump: 0,
    },
  },
}

const EURO: FunStyle = {
  id: 'euroviisu',
  bpm: 150,
  voicing: 'triad',
  longKick: true,
  parts: {
    intro: {
      drums: { kick: lane({ x: 100 }, '................', 'x.......x.......') },
      chords: [
        { inst: 'supersaw', lane: lane({ h: 45 }, 'h'), len: 3.9, voicing: 'wide' },
        { inst: 'pluck', lane: lane({ a: 70 }, 'a.a.a.a.a.a.a.a.'), len: 0.25, octave: 12 },
      ],
      pump: 0,
    },
    verse: {
      drums: {
        kick: lane({ x: 110 }, 'x.........x.....'),
        clap: lane({ x: 100 }, '........x.......'),
        hat: lane({ x: 50, g: 30 }, 'x.g.x.g.x.g.x.g.'),
      },
      bass: { inst: 'synthbass', lane: lane({ 1: 100, p: 95 }, '1.........1....p'), len: 1.2 },
      chords: [
        { inst: 'pluck', lane: lane({ a: 75 }, 'a.a.a.a.a.a.a.a.'), len: 0.25, octave: 12 },
        { inst: 'supersaw', lane: lane({ h: 40 }, 'h'), len: 3.9, voicing: 'wide' },
      ],
      pump: 0.25,
    },
    chorus: {
      drums: {
        kick: FOUR(120),
        clap: lane({ x: 110 }, '....x.......x...'),
        hatOpen: lane({ o: 100 }, '..o...o...o...o.'),
        shaker: lane({ a: 62, x: 42 }, 'axaxaxaxaxaxaxax'),
        crash: lane({ c: 105 }, 'c', '.'),
      },
      bass: { inst: 'synthbass', lane: lane({ 1: 110, 8: 100 }, '..1...1...1...8.'), len: 0.3 },
      chords: [
        { inst: 'supersaw', lane: lane({ h: 80 }, 'h'), len: 3.9, voicing: 'wide' },
        { inst: 'pluck', lane: lane({ a: 70 }, 'a.a.a.a.a.a.a.a.'), len: 0.25, octave: 12 },
      ],
      pump: 0.6,
    },
    build: { drums: BUILD_DRUMS, chords: [{ inst: 'supersaw', lane: lane({ h: 60 }, 'h'), len: 3.9, voicing: 'wide' }], pump: 0 },
    ending: {
      drums: { kick: lane({ x: 120 }, 'x'), clap: lane({ x: 105 }, 'x'), crash: lane({ c: 110 }, 'c') },
      bass: { inst: 'synthbass', lane: lane({ 1: 110 }, '1'), len: 2 },
      chords: [{ inst: 'supersaw', lane: lane({ h: 80 }, 'h'), len: 3, voicing: 'wide' }],
      pump: 0,
    },
  },
}

const HATS8 = lane({ x: 48, g: 28 }, 'x.g.x.g.x.g.x.g.')
const HATS16 = lane({ x: 50, g: 28 }, 'xgxgxgxgxgxgxgxg')
const PAD: ChordLane = { inst: 'supersaw', lane: lane({ h: 50 }, 'h'), len: 3.9, voicing: 'wide' }

const SYNTHPOP_VERSE: PartLanes = {
  drums: { kick: FOUR(108), clap: lane({ x: 88 }, '....x.......x...'), hat: HATS8 },
  bass: { inst: 'synthbass', lane: lane({ 1: 100, 8: 90 }, '..1...1...1...8.'), len: 0.3 },
  chords: [{ inst: 'epiano', lane: lane({ x: 76 }, 'x.....x.........'), len: 1.2 }],
  pump: 0.3,
}
const SYNTHPOP: FunStyle = {
  id: 'synthpop',
  bpm: 124,
  voicing: 'ninth',
  parts: {
    verse: SYNTHPOP_VERSE,
    chorus: {
      drums: {
        kick: FOUR(116),
        clap: lane({ x: 100 }, '....x.......x...'),
        hatOpen: lane({ o: 85 }, '..o...o...o...o.'),
        shaker: lane({ a: 58, x: 36 }, 'axaxaxaxaxaxaxax'),
        crash: CRASH,
      },
      bass: { inst: 'synthbass', lane: lane({ 1: 108, 8: 96 }, '..1...1...1...8.'), len: 0.3 },
      chords: [
        { inst: 'pluck', lane: lane({ x: 85 }, '..x...x...x..x..'), len: 0.4, octave: 12 },
        { ...PAD, lane: lane({ h: 60 }, 'h') },
      ],
      pump: 0.5,
    },
    ...frame(SYNTHPOP_VERSE, PAD, SYNTHPOP_VERSE.bass),
  },
}

const FUTURE_VERSE: PartLanes = {
  drums: { kick: lane({ x: 108 }, 'x.........x.....'), clap: lane({ x: 95 }, '........x.......'), hat: HATS8 },
  bass: { inst: 'bass808', lane: lane({ 1: 100 }, '1.........1.....'), len: 1.6 },
  chords: [{ inst: 'pluck', lane: lane({ a: 72 }, 'a.a.a.a.a.a.a.a.'), len: 0.3, octave: 12, voicing: 'ninth' }],
  pump: 0.25,
}
const FUTURE: FunStyle = {
  id: 'futurebass',
  bpm: 150,
  voicing: 'wide',
  parts: {
    verse: FUTURE_VERSE,
    chorus: {
      drums: {
        kick: lane({ x: 118 }, 'x.........x.....', 'x.........x..x..'),
        clap: lane({ x: 105 }, '........x.......'),
        snare: lane({ g: 50 }, '...............g'),
        hat: HATS16,
        crash: CRASH,
      },
      bass: { inst: 'bass808', lane: lane({ 1: 108 }, '1.........1.....'), len: 1.6 },
      chords: [{ inst: 'supersaw', lane: lane({ x: 95 }, 'x..x..x...x..x..', 'x..x..x...x.x.x.'), len: 0.5 }],
      pump: 0.55,
    },
    ...frame(FUTURE_VERSE, PAD, FUTURE_VERSE.bass),
  },
}

export const FUN_STYLES: FunStyle[] = [DISKO, EURO, SYNTHPOP, FUTURE]

// ---------- lanes → grooves ----------

const BASS_DEG: Record<string, string> = { 1: '1', 8: '1+', 7: 'm7', 5: '5', 3: '3', d: '1+', p: 'p' }
const DEAD_NOTE_LEN = 0.06

/** Bars a lane plays over: its own bar list, repeated to the groove's length. */
function laneBars(l: Lane, bars: number, note: (ch: string, beat: number, vel: number) => GrooveNote | null): GrooveNote[][] {
  return Array.from({ length: bars }, (_, b) => {
    const s = l.bars[b % l.bars.length]
    const out: GrooveNote[] = []
    for (let k = 0; k < s.length; k++) {
      const vel = l.vel[s[k]]
      if (!vel) continue
      const n = note(s[k], (k * 4) / s.length, vel)
      if (n) out.push(n)
    }
    return out
  })
}

const STILL = { vol: 0, skip: 0, time: 0 }
const lcm = (a: number, b: number): number => { const g = (x: number, y: number): number => (y ? g(y, x % y) : x); return (a * b) / g(a, b) }

/** One part of a style as a groove for the arranger (4/4). */
export function partGroove(style: FunStyle, part: PartLanes): Groove {
  const lanes = [...Object.values(part.drums), ...(part.bass ? [part.bass.lane] : []), ...part.chords.map((c) => c.lane)]
  const bars = lanes.reduce((n, l) => lcm(n, l.bars.length), 1)
  const tracks: GrooveTrack[] = []
  for (const [name, l] of Object.entries(part.drums) as [FunDrum, Lane][]) {
    const fun = name === 'kick' && style.longKick ? 'kickLong' : name
    tracks.push({ role: 'drums', drum: name as DrumName, fun, human: STILL, bars: laneBars(l, bars, (_, beat, vel) => ({ beat, len: 0, vel })) })
  }
  if (part.bass) {
    const { inst, len } = part.bass
    tracks.push({
      role: 'bass', fun: inst, human: STILL,
      bars: laneBars(part.bass.lane, bars, (ch, beat, vel) => ({ beat, vel, len: ch === 'd' ? DEAD_NOTE_LEN : len, deg: BASS_DEG[ch] ?? '1' })),
    })
  }
  for (const c of part.chords) {
    tracks.push({
      role: 'piano', fun: c.inst, voicing: c.voicing ?? style.voicing, octave: c.octave, human: STILL,
      bars: laneBars(c.lane, bars, (ch, beat, vel) => ({
        beat, vel, len: c.len,
        ...(c.top ? { top: c.top } : {}),
        ...(ch === 'n' ? { next: true } : ch === 'a' ? { arp: true } : ch === 'h' ? { held: true } : ch === 't' ? { top: 1 } : {}),
      })),
    })
  }
  return { source: `ours: lib/styles/fun.ts ${style.id}`, bars, tracks, pump: part.pump }
}

/** A style's variations for the arranger. */
export function funVariants(style: FunStyle): Variants {
  const g = (p: PartLanes) => partGroove(style, p)
  return { intro: g(style.parts.intro), verse: g(style.parts.verse), chorus: g(style.parts.chorus), build: g(style.parts.build), ending: g(style.parts.ending) }
}
