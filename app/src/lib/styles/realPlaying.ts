/**
 * Real players' phrases as a style's lanes (the M19 method: docs/patterns/style-method.md).
 *
 * Drums (Task 106): the whole kit of one drummer's held groove, every hit where the drummer played it, its
 * three loudness levels in the drummer's own proportions. Only the overall loudness of each drum is
 * the style's (`top`: the velocity of the drum's accent), so the band's mix stays as it was. Pure.
 */
import type { Articulation, BassLane, ChordLane, Lane, PartLanes } from './fun'
import type { RealGroove } from './popDrums.gen'
import type { RealBass, RealComp } from './popPiano.gen'

/** The loudest velocity per kit piece; a piece not named plays at `other`. */
export type DrumTop = Partial<Record<string, number>> & { other: number }

/** Pieces one hand plays on one drum family share a scale: the leader's (the snare's for the
 * cross-stick, the closed hat's for the open and pedal hat), so a soft hit stays soft. */
const LEADER: Record<string, string> = { rim: 'asnare', ahatOpen: 'ahat', hatPedal: 'ahat' }

export function realDrums(groove: RealGroove, top: DrumTop): PartLanes['drums'] {
  const peak = (p: string) => Math.max(...Object.values(groove.lanes[p].vel))
  const out: Record<string, Lane> = {}
  for (const [piece, l] of Object.entries(groove.lanes)) {
    const lead = groove.lanes[LEADER[piece]] ? LEADER[piece] : piece
    const k = (top[lead] ?? top.other) / peak(lead)
    out[piece] = { real: true, bars: l.bars, vel: Object.fromEntries(Object.entries(l.vel).map(([c, v]) => [c, Math.max(1, Math.round(v * k))])) }
  }
  return out as PartLanes['drums']
}

/**
 * A real pianist's comping phrase as a chord lane (Task 107): the rhythm as played (x the chord
 * struck, a one note of it), the pianist's note length, the chord's velocity set to `top` and the
 * single notes kept in the pianist's proportion. Our voicing fits the notes to our chords.
 */
export function realComp(phrase: RealComp, top: number, extra: Partial<ChordLane> = {}): ChordLane {
  const peak = phrase.vel.x ?? phrase.vel.a ?? top
  const vel = Object.fromEntries(Object.entries(phrase.vel).map(([c, v]) => [c, Math.round(((v ?? peak) * top) / peak)]))
  return { inst: 'piano', lane: { bars: phrase.bars, vel, real: true }, len: phrase.len, ...extra }
}

/**
 * A pianist's left hand as the bass, locked with the drummer (Task 108): the left hand's notes and
 * roles as played (POP909, the same bars as the piano), and the drummer's kick added where the
 * bass is silent, each new note on the role of the note before it ("the bass should follow the
 * kick", "line root notes up with the kick": web:bass-musicradar-kick-bass, web:bass-ni-write-
 * bassline, web:bass-landr-10-basslines). A kick within a 16th of a bass note, or a ghost kick, adds
 * nothing. `top`: the root's velocity.
 */
export function realBass(bass: RealBass, kick: Lane | undefined, top: number, articulation: Articulation, inst = 'bass'): BassLane {
  const kicks = kick?.bars ?? ['']
  const n = Math.max(bass.bars.length, kicks.length)
  const loud = (c: string) => c !== '.' && c !== 'g'
  const bars = Array.from({ length: n }, (_, b) => {
    const line = [...bass.bars[b % bass.bars.length]]
    const k = kicks[b % kicks.length] ?? ''
    let role = line[0] !== '.' ? line[0] : '1'
    for (let s = 0; s < 16; s++) {
      if (line[s] !== '.') { role = line[s]; continue }
      if (loud(k[s] ?? '.') && line[s - 1] !== undefined && line[s - 1] === '.' && (line[s + 1] ?? '.') === '.') line[s] = role
    }
    if (line[0] === '.') line[0] = '1'
    return line.join('')
  })
  const vel = { 1: top, 8: top - 4, 5: top - 6, 3: top - 8, 7: top - 8, P: top - 8 }
  // Lengths by the bassists' rules (fun.ts articulate), not the pianist's: a piano's left hand
  // rings on the sustain pedal, a bass player shapes the groove by where each note stops.
  return { inst, lane: { bars, vel, real: true }, len: bass.len, articulation }
}
