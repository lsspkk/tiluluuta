/**
 * Rock's guitar (Task 161, docs/audio/rock-guitar-tone.md): the power chords through our own amp,
 * double tracked (rockgtr, and the palm-muted rockmute), alone or with the band. Compare tab: Rock's
 * candidates lessons and recorded still play the old drivegtr.
 */
import type { Topic } from '../topic'

const with_ = { bass: false, drums: false }
const GUITARS = ['rockgtr', 'rockmute', 'rockcrunch', 'elgtr', 'drivegtr']

export const rockGuitar: Topic = {
  id: 'rockgtr',
  title: 'Rock guitar',
  howTo: 'Rock\'s guitars alone: the chorus plays rockgtr (open) and rockmute (the scratch), the verse rockcrunch (low gain) over a soft rockmute chug. Turn on the bass and the drums to hear them in the band.',
  styles: ['rock'],
  plays: (lane) => GUITARS.includes(lane) || (with_.bass && (lane === 'bass' || lane === 'rockbass')) || (with_.drums && lane === 'drums'),
  controls(ui) {
    ui.box('lab.rockBass', 'With the bass', () => with_.bass, (v) => (with_.bass = v), false)
    ui.box('lab.rockDrums', 'With the drums', () => with_.drums, (v) => (with_.drums = v), false)
  },
  values: () => ({ with: with_ }),
}
