/**
 * Topic: compare a style's versions (Task 137; the user, 2026-12-20: "short songs that are easy to
 * differentiate between some styles you created and choose better one"). Only the styles that
 * have more than one version; the demo songs play the whole form, intro A B A ending.
 */
import { STYLES } from '../../lib/styles/styles'
import type { Topic } from '../topic'
import { DEMOS, SHORTS } from '../songs'
import { versionsOf } from '../versions'

export const compare: Topic = {
  id: 'compare',
  title: 'Compare versions',
  howTo: 'Pick a style and a song, then tap a version card: it plays from the top through intro, A, B, A and the ending. Star the best one per style, write why, copy the JSON.',
  styles: STYLES.filter((s) => versionsOf(s.id).length > 1).map((s) => s.id),
  songs: [...DEMOS, ...SHORTS],
  controls() {},
}
