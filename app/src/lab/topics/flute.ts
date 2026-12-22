/**
 * Topic: Akustinen folk's flute as a line (Task 136): the three energy phases, each forced on
 * every A and B part or drawn as the app draws them, and the second voice a sixth below (chorus).
 */
import { lineTune, type Phase } from '../../lib/styles/phases'
import type { Topic } from '../topic'
import { QUICK, SLOW, SHORTS } from '../songs'

const alone = { on: false }
const PHASES: (Phase | null)[] = [null, 'rest', 'normal', 'build']

export const flute: Topic = {
  id: 'flute',
  title: 'Flute line',
  howTo: 'Akustinen folk: the flute plays one soothing line by step, never the root; a rhythm theme holds per 4-bar phrase, calm in the verse (A), busier in the chorus (B). Phase 0 = drawn per part (as the app), 1 rest, 2 normal, 3 build. The chorus adds the second voice a sixth below.',
  styles: ['folkband'],
  songs: [QUICK, SLOW, 'C major pop, A + B: C G Am F | F G Em Am', 'D major: D G A D Bm G A D', ...SHORTS],
  plays: (lane) => !alone.on || lane === 'flute',
  controls(ui) {
    ui.box('lab.fluteAlone', 'Flute alone', () => alone.on, (v) => (alone.on = v), false)
    ui.slider('lineTune.force', 'Phase (0 drawn, 1 rest, 2 normal, 3 build)', 0, 3, 1, () => PHASES.indexOf(lineTune.force), (v) => (lineTune.force = PHASES[v] ?? null))
    ui.box('lineTune.second', 'Second voice a sixth below (chorus)', () => lineTune.second, (v) => (lineTune.second = v))
  },
  values: () => ({ lineTune }),
}
