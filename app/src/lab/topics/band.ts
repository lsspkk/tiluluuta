/**
 * Topic: a whole style, every instrument switched on or off, to hear one player against the
 * band or alone. Works for every style; the start for a topic of its own.
 */
import type { Topic } from '../topic'

const muted = new Set<string>()

export const band: Topic = {
  id: 'band',
  title: 'Band',
  howTo: 'Any style with its whole band. Switch instruments off to hear one player alone or against the others.',
  plays: (lane) => lane === 'pump' || !muted.has(lane),
  controls(ui, lanes) {
    ui.heading('Instruments')
    for (const lane of lanes.filter((l) => l !== 'pump')) {
      ui.box(`lab.plays.${lane}`, lane, () => !muted.has(lane), (v) => (v ? muted.delete(lane) : muted.add(lane)), false)
    }
  },
}
