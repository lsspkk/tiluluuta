/**
 * Topic: how the band picks its patterns (Task 171). The rules in plain words, a switch between
 * simple repeats (the app now) and a new draw every bar (as before 2026-12-22), and the room's
 * bar-by-bar list open, which says why each pattern was picked.
 */
import { pickTune } from '../../lib/styles/pick'
import type { Topic } from '../topic'

export const picks: Topic = {
  id: 'picks',
  title: 'How the band picks',
  howTo: 'Simple repeats is what the app plays. Switch it off while a song plays to hear the old way: a new draw every bar. The list below shows every bar: what each instrument plays and why.',
  rules: [
    'Each instrument has a few patterns. First, those that cannot play here are left out: made for another chord change, another kind of chord, another place in the part, or another length than the chord lasts.',
    'If one pattern is left, it plays. A pattern with weight 9 always plays where it fits.',
    'If several are left, one is drawn, and a bigger weight means better odds.',
    'Simple repeats: that choice then stays. Every time the same situation comes back in this part, the same pattern plays, and when part A returns it plays as it did the first time.',
    'So the band changes only when the music does: a new part, a chord change with its own move, the last bar of a part.',
    'A pattern written as several bars plays them in order. Fills between parts come on top of this.',
  ],
  controls(ui) {
    ui.box('pickTune.simple', 'Simple repeats', () => pickTune.simple, (v) => (pickTune.simple = v), false)
  },
  values: () => ({ pickTune }),
}
