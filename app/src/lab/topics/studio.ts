/**
 * Topic: the studio (epic M20): the studio bank's sounds and the mix (buses, room, echo, master)
 * against how the band sounded before, each on its own switch. Which sounds and why: /sounds.html.
 */
import { studioTune } from '../../lib/audio/studio'
import { switchAtBar } from '../loop'
import type { Topic } from '../topic'

export const studio: Topic = {
  id: 'studio',
  title: 'Studio',
  howTo: 'The new sounds and the new mix, as the app plays now. Switch each off to hear the band as it was. The levels are matched, so listen to the sound, not the loudness. Which sounds were chosen and why: /sounds.html.',
  controls(ui) {
    ui.box('studioTune.sounds', 'New sounds', () => studioTune.sounds, (v) => {
      studioTune.sounds = v
      // The other bank's samples load first; until then the ones at hand play.
      void switchAtBar()
    })
    ui.box('studioTune.mix', 'New mix (room, echo, master)', () => studioTune.mix, (v) => (studioTune.mix = v))
  },
  values: () => ({ studioTune }),
}
