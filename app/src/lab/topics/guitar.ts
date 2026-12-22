/**
 * Topic: the acoustic guitar (Tasks 124–133, was the guitar lab): a style's guitar, each trick
 * switched and adjusted on the fly, with or without its bass.
 */
import { ACOUSTIC, acousticOn, PICK_NOISE } from '../../lib/audio/acoustic'
import { dampTune, strumModel, strumTune } from '../../lib/theory/guitar'
import { SHORTS } from '../songs'
import type { Topic } from '../topic'

const G = ACOUSTIC.steelgtr
const withBass = { on: true }

export const guitar: Topic = {
  id: 'guitar',
  title: 'Guitar',
  howTo: 'The steel guitar alone (and its bass). Compare "All tricks off" with "All tricks on", or switch one at a time.',
  styles: ['polska', 'polkka', 'sottiisi', 'jenkka', 'pelimannivalssi'],
  songs: ['A minor: Am Dm E Am Am Dm E Am', 'C minor: Cm Fm G Cm Bb Eb Ab G', 'D major: D G A D Bm G A D', ...SHORTS],
  plays: (lane) => lane === 'steelgtr' || (withBass.on && (lane === 'upright' || lane === 'tuba')),
  controls(ui) {
    ui.box('lab.withBass', 'With the double bass / tuba', () => withBass.on, (v) => (withBass.on = v), false)
    ui.heading('Sound')
    ui.box('acousticOn.filter', 'Darker when soft (velocity to low-pass)', () => acousticOn.filter, (v) => (acousticOn.filter = v))
    ui.slider('ACOUSTIC.steelgtr.darkHz', '… darkest cutoff Hz', 600, 6000, 100, () => G.darkHz, (v) => (G.darkHz = v))
    ui.box('acousticOn.keytrack', 'High strings keep their brightness (filter follows pitch)', () => acousticOn.keytrack, (v) => (acousticOn.keytrack = v))
    ui.box('acousticOn.cents', 'A few cents out of tune per note', () => acousticOn.cents, (v) => (acousticOn.cents = v))
    ui.slider('ACOUSTIC.steelgtr.cents', '… cents', 0, 15, 1, () => G.cents, (v) => (G.cents = v))
    ui.box('acousticOn.sharp', 'Hard low strings start sharp', () => acousticOn.sharp, (v) => (acousticOn.sharp = v))
    ui.box('acousticOn.pan', 'Strings spread in stereo', () => acousticOn.pan, (v) => (acousticOn.pan = v))
    ui.slider('ACOUSTIC.steelgtr.width', '… width', 0, 1, 0.05, () => G.width, (v) => (G.width = v))
    ui.box('acousticOn.stroke', 'Keep the pick stroke (sample from its start)', () => acousticOn.stroke, (v) => (acousticOn.stroke = v))
    ui.box('acousticOn.noise', 'Pick scrape noise per string', () => acousticOn.noise, (v) => (acousticOn.noise = v))
    ui.slider('PICK_NOISE.level', '… noise level', 0, 0.3, 0.01, () => PICK_NOISE.level, (v) => (PICK_NOISE.level = v))
    ui.slider('PICK_NOISE.hz', '… noise Hz', 1000, 8000, 100, () => PICK_NOISE.hz, (v) => (PICK_NOISE.hz = v))
    ui.heading('Strum')
    ui.box('strumModel.measured', 'Measured strum (GuitarSet: 3–4 strings, uneven gaps); off = Task 123 model', () => strumModel.measured, (v) => (strumModel.measured = v))
    ui.slider('strumTune.sweep', '… sweep speed (x measured; smaller = faster)', 0.3, 2, 0.05, () => strumTune.sweep, (v) => (strumTune.sweep = v))
    ui.box('strumModel.sympathetic', 'Unstruck strings ring along (sympathetic)', () => strumModel.sympathetic, (v) => (strumModel.sympathetic = v))
    ui.slider('strumTune.sympathy', '… sympathetic level', 0, 0.5, 0.01, () => strumTune.sympathy, (v) => (strumTune.sympathy = v))
    ui.heading('Damping')
    const D = dampTune
    ui.box('strumModel.damp', 'Measured damping (hand damps before a far strum; off = pick only)', () => strumModel.damp, (v) => (strumModel.damp = v))
    ui.slider('dampTune.pickMs', '… pick stops the strings when the next strum is closer than (ms)', 100, 1000, 25, () => D.pickMs, (v) => (D.pickMs = v))
    ui.slider('dampTune.ring', '… ring to the next pick (share; 1 = until it hits)', 0.3, 1, 0.05, () => D.ring, (v) => (D.ring = v))
    ui.slider('dampTune.missedGaps', '… missed strings ring on (gaps)', 0.5, 4, 0.25, () => D.missedGaps, (v) => (D.missedGaps = v))
    ui.slider('dampTune.farMs', '… a far strum is farther than (ms)', 300, 1500, 25, () => D.farMs, (v) => (D.farMs = v))
    ui.slider('dampTune.near', '… hand damps at, between the two (share of gap)', 0.2, 1, 0.05, () => D.near, (v) => (D.near = v))
    ui.slider('dampTune.far', '… hand damps at, far strums (share of gap)', 0.2, 1, 0.05, () => D.far, (v) => (D.far = v))
  },
  values: () => ({ acousticOn, steelgtr: G, PICK_NOISE, strumModel, strumTune, dampTune }),
}
