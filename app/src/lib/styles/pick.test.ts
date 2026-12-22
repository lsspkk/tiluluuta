import { describe, expect, it } from 'vitest'
import type { Chord } from '../theory/chords'
import type { Pattern } from './pick'
import { chordSpans, droneFit, moveTo, newPickState, patternBar, pickPattern, pickTune, placePattern } from './pick'

const C: Chord = { root: 0, quality: 'maj' }
const F: Chord = { root: 5, quality: 'maj' }
const G: Chord = { root: 7, quality: 'maj' }
const Am: Chord = { root: 9, quality: 'min' }
const fixed = (v: number) => () => v
const note = (beat: number, deg = '1') => ({ beat, len: 1, vel: 100, deg })
const pat = (id: string, beats: number, weight: number, extra: Partial<Pattern> = {}): Pattern => ({ id, beats, weight, notes: [note(0)], ...extra })

describe('moveTo', () => {
  it('names the move to the next root', () => {
    expect(moveTo(C, F)).toBe('up4')
    expect(moveTo(C, G)).toBe('up5')
    expect(moveTo(C, Am)).toBe('down3')
    expect(moveTo(G, Am)).toBe('up2')
    expect(moveTo(C, undefined)).toBe('end')
  })
})

describe('chordSpans', () => {
  it('splits a 4/4 bar with two chords into two 2-beat spans', () => {
    const s = chordSpans([C, C, G, G], 0, 4)
    expect(s.map((x) => [x.start, x.beats, x.move, x.phrase])).toEqual([
      [0, 2, 'up5', 'first'],
      [2, 2, 'end', 'last'],
    ])
  })

  it('splits a chord longer than 8 beats and looks past the part for the move', () => {
    const chords = [...Array(12).fill(C), F]
    const s = chordSpans(chords, 0, 12)
    expect(s.map((x) => [x.beats, x.move])).toEqual([[8, 'up4'], [4, 'up4']])
  })
})

describe('pickPattern', () => {
  const span = { beats: 4, chord: C, move: 'up4' as const, phrase: 'middle' as const }

  it('keeps the masks: a pattern for "a fourth up" only before a fourth up, weight 9 always', () => {
    const ps = [pat('plain', 4, 5), pat('fourth', 4, 9, { mask: { next: ['up4'] } })]
    expect(pickPattern(ps, span, fixed(0.1))?.id).toBe('fourth')
    expect(pickPattern(ps, { ...span, move: 'up5' }, fixed(0.1))?.id).toBe('plain')
  })

  it('draws by weight and never repeats the last pick when another fits', () => {
    const ps = [pat('a', 4, 1), pat('b', 4, 3)]
    expect(pickPattern(ps, span, fixed(0.1))?.id).toBe('a')
    expect(pickPattern(ps, span, fixed(0.9))?.id).toBe('b')
    expect(pickPattern(ps, span, fixed(0.9), 'b')?.id).toBe('a')
  })

  it('uses the shortest longer pattern (cut) when none has the length, else a shorter one', () => {
    expect(pickPattern([pat('four', 4, 5), pat('eight', 8, 5)], { ...span, beats: 2 }, fixed(0.5))?.id).toBe('four')
    expect(pickPattern([pat('one', 1, 5), pat('two', 2, 5)], { ...span, beats: 4 }, fixed(0.5))?.id).toBe('two')
  })

  it('skips weight 0 (off)', () => {
    expect(pickPattern([pat('off', 4, 0)], span, fixed(0.5))).toBeUndefined()
  })
})

describe('placePattern', () => {
  it('repeats a short pattern and cuts a long one at the span end', () => {
    const two = pat('two', 2, 5, { notes: [note(0), note(1.5)] })
    expect(placePattern(two, { start: 4, beats: 4 }).map((n) => n.beat)).toEqual([4, 5.5, 6, 7.5])
    const long = pat('long', 4, 5, { notes: [note(0), note(3)] })
    expect(placePattern(long, { start: 0, beats: 2 }).map((n) => n.beat)).toEqual([0])
  })
})

describe('patternBar (a test style with two masked bass patterns)', () => {
  const track = {
    role: 'bass',
    patterns: [
      pat('roots', 4, 5, { notes: [note(0), note(2)] }),
      pat('walkUp', 4, 9, { mask: { next: ['up4'] }, notes: [note(0), note(3, 'A<')] }),
    ],
  }
  // C for a bar, then F (a fourth up), then F → G (a step up).
  const chords = [C, C, C, C, F, F, F, F, G, G, G, G]
  const spans = chordSpans(chords, 0, 12)
  const state = newPickState()
  const bar = (start: number) => patternBar(track, { start, meter: 4, spans, phrase: 'middle', rnd: fixed(0.3) }, state)

  it('plays the approach pattern before the chord a fourth up, the plain one elsewhere', () => {
    expect(bar(0).map((n) => n.deg)).toEqual(['1', 'A<'])
    expect(bar(4).map((n) => n.deg)).toEqual(['1', '1'])
  })

  it('picks drums per bar with the bar as the span', () => {
    const drums = { role: 'drums', patterns: [pat('beat', 4, 5), pat('fill', 4, 9, { mask: { phrase: ['last'] } })] }
    const last = patternBar(drums, { start: 8, meter: 4, spans, phrase: 'last', rnd: fixed(0.3) }, newPickState())
    const mid = patternBar(drums, { start: 0, meter: 4, spans, phrase: 'middle', rnd: fixed(0.3) }, newPickState())
    expect(last).toHaveLength(1)
    expect(mid).toHaveLength(1)
    const s = newPickState()
    patternBar(drums, { start: 8, meter: 4, spans, phrase: 'last', rnd: fixed(0.3) }, s)
    expect(s.prev.get(drums)).toBe('fill')
  })
})

describe('the pick state kept by the track (Task 145)', () => {
  const track = { role: 'bass', patterns: [pat('a', 8, 5, { notes: [note(0, 'a'), note(4, 'a')] }), pat('b', 8, 5, { notes: [note(0, 'b'), note(4, 'b')] })] }
  // C held for 8 beats: one span over two bars.
  const spans = chordSpans([C, C, C, C, C, C, C, C], 0, 8)

  it('holds a span\'s pattern over the bar line', () => {
    const state = newPickState()
    const first = patternBar(track, { start: 0, meter: 4, spans, phrase: 'first', rnd: fixed(0.1) }, state)
    const second = patternBar(track, { start: 4, meter: 4, spans, phrase: 'last', rnd: fixed(0.9) }, state)
    expect(first.map((n) => n.deg)).toEqual(['a'])
    expect(second.map((n) => n.deg)).toEqual(['a'])
  })

  it('lets drums draw each bar anew, without no-repeat', () => {
    const drums = { role: 'drums', patterns: [pat('x', 4, 5), pat('y', 4, 5)] }
    const state = newPickState()
    const ids = [0, 4].map((start) => {
      patternBar(drums, { start, meter: 4, spans, phrase: 'middle', rnd: fixed(0.1) }, state)
      return state.prev.get(drums)
    })
    expect(ids).toEqual(['x', 'x'])
  })
})

describe("a lane's own bars in order (Task 169)", () => {
  const own = (id: string, index: number, deg: string) => pat(id, 4, 5, { notes: [note(0, deg)], ownBar: { index, of: 2 } })
  const track = { role: 'bass', patterns: [own('bar0', 0, '1'), own('bar1', 1, '5'), pat('walk', 4, 5, { mask: { next: ['up4'] }, notes: [note(0, 'A')] })] }
  const spans = chordSpans([C, C, C, C, G, G, G, G, Am, Am, Am, Am, Am, Am, Am, Am], 0, 16).flatMap((s) => (s.beats > 4 ? [{ ...s, beats: 4 }, { ...s, start: s.start + 4, beats: 4 }] : [s]))
  const play = (ordered: boolean) => {
    pickTune.simple = ordered
    const state = newPickState()
    const degs = [0, 1, 2, 3].map((b) => patternBar(track, { start: b * 4, meter: 4, spans, phrase: 'middle', rnd: fixed(0.1), partBar: b }, state).map((n) => n.deg).join(''))
    pickTune.simple = true
    return degs
  }
  it('plays bar 0 on even bars and bar 1 on odd ones', () => {
    expect(play(true)).toEqual(['1', '5', '1', '5'])
  })
})

describe('simple repeats (Task 171)', () => {
  const track = { role: 'bass', patterns: [pat('a', 4, 5, { notes: [note(0, 'a')] }), pat('b', 4, 5, { notes: [note(0, 'b')] }), pat('end', 4, 9, { mask: { phrase: ['last'] }, notes: [note(0, 'e')] })] }
  const chords = [C, F, C, F].flatMap((c) => [c, c, c, c])
  const spans = chordSpans(chords, 0, 16)
  /** Draws that would alternate: 0.1, 0.9, 0.1 ... */
  const bars = (part: string, state = newPickState()) => {
    const heard: string[] = []
    state.log = (_, __, why) => heard.push(why.how)
    const degs = [0, 1, 2, 3].map((b) => patternBar(track, { start: b * 4, meter: 4, spans, phrase: 'middle', rnd: fixed(b % 2 ? 0.9 : 0.1), partBar: b, part }, state).map((n) => n.deg).join(''))
    return { degs: degs.join(''), heard }
  }
  it('the first draw stays, the last bar keeps its own pattern, and each pick says why', () => {
    expect(bars('A')).toEqual({ degs: 'aaae', heard: ['drawn', 'repeat', 'repeat', 'always'] })
  })
  it('a held chord plays the own bars in order', () => {
    const own = (i: number) => pat(`bar${i}`, 4, 5, { ownBar: { index: i, of: 2 }, notes: [note(0, String(i))] })
    const held = { role: 'bass', patterns: [own(0), own(1)] }
    const long = chordSpans(Array(16).fill(C), 0, 16)
    const state = newPickState()
    expect([0, 1, 2, 3].map((b) => patternBar(held, { start: b * 4, meter: 4, spans: long, phrase: 'middle', rnd: fixed(0.1), partBar: b, part: 'A' }, state).map((n) => n.deg).join('')).join('')).toBe('0101')
  })
})

describe('drone sections (Task 119)', () => {
  const amKey = { tonic: 9, mode: 'minor' as const }
  const span = (chord: Chord, droneFit: number) => ({ beats: 3, chord, move: 'same' as const, phrase: 'middle' as const, droneFit })
  const plain = pat('plain', 3, 5)
  const drone = pat('drone', 3, 5, { drone: true })

  it('scores a chord over the drone by its root above the key: I IV V fit, a half step or a sixth does not', () => {
    expect(droneFit(9, amKey)).toBe(1) // Am, I
    expect(droneFit(2, amKey)).toBe(1) // Dm, IV
    expect(droneFit(4, amKey)).toBe(1) // E, V
    expect(droneFit(0, amKey)).toBe(0.8) // C, a third
    expect(droneFit(11, amKey)).toBe(0.25) // B, a second
    expect(droneFit(5, amKey)).toBe(0) // F, a sixth
    expect(droneFit(10, amKey)).toBe(0) // B♭, a half step
  })

  it('plays a drone pattern only in a drone section', () => {
    expect(pickPattern([plain, drone], span(Am, 1), fixed(0.99))?.id).toBe('plain')
    expect(pickPattern([plain, drone], span(Am, 1), fixed(0.99), undefined, { on: true, after: false })?.id).toBe('drone')
  })

  it('plays the plain chord where the chord clashes with the drone', () => {
    for (const r of [0, 0.5, 0.99]) expect(pickPattern([plain, drone], span(F, 0), fixed(r), undefined, { on: true, after: true })?.id).toBe('plain')
  })

  it('keeps droning once a drone pattern played', () => {
    // weight 5 x fit 1 x book weight 3 x stay 4 = 60 against the plain 5: only the last 1/13 draws plain.
    expect(pickPattern([plain, drone], span(Am, 1), fixed(0.9), undefined, { on: true, after: true })?.id).toBe('drone')
  })

  it('gives every span its fit when the key is known', () => {
    const spans = chordSpans([Am, Am, Am, F, F, F], 0, 6, amKey)
    expect(spans.map((s) => s.droneFit)).toEqual([1, 0])
  })
})
