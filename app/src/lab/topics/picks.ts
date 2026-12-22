/**
 * Topic: the arranger's pick state across bar lines (Task 145). Off is the app now: every bar
 * starts a new pick, so a chord held over the bar line may change pattern in its second bar, and
 * "never the same pattern twice in a row" and the drone's stay hold only inside a bar. On: the
 * pick holds over the bar line and those rules work bar to bar. Drums are drawn per bar either way.
 * The second switch (Task 169): a lane's own bars in their written order when the lane also has
 * alternatives (Pelimannivalssi's bass: the root one bar, the fifth the next).
 */
import { pickTune } from '../../lib/styles/pick'
import type { Topic } from '../topic'
import { QUICK, SHORTS, SLOW } from '../songs'

export const picks: Topic = {
  id: 'picks',
  title: 'Picks over bar lines',
  howTo: 'Polska and Pop on Slow changes (each chord 4 bars) and Quick changes. Switch "Picks hold over the bar line" on and off while it plays. On: a held chord keeps its bass and chord pattern, no pattern twice in a row, Polska\'s drone stays longer. Off: as the app plays now. Pelimannivalssi on the waltz song: switch "Own bars in order": on, the bass plays root one bar, fifth the next; off, either one by chance.',
  styles: ['polska', 'pop', 'pelimannivalssi'],
  songs: [SLOW, QUICK, SHORTS.find((s) => s.startsWith('Waltz')) ?? SHORTS[0]],
  controls(ui) {
    ui.box('pickTune.stable', 'Picks hold over the bar line', () => pickTune.stable, (v) => (pickTune.stable = v), false)
    ui.box('pickTune.ordered', 'Own bars in order', () => pickTune.ordered, (v) => (pickTune.ordered = v), false)
  },
  values: () => ({ pickTune }),
}
