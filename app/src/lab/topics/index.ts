/** The listening room's topics, in the order of the tabs. A new topic: its file here, a line below. */
import type { Topic } from '../topic'
import { band } from './band'
import { compare } from './compare'
import { guitar } from './guitar'
import { flute } from './flute'
import { rockGuitar } from './rockGuitar'
import { picks } from './picks'
import { studio } from './studio'

export const TOPICS: Topic[] = [compare, band, guitar, flute, rockGuitar, picks, studio]
