/**
 * Style worlds (Task 56, epics.md M14): pages where a style's options are heard and chosen. A world
 * is data: its name and its styles. A world shows once one of its styles has options.
 */
import { FUN_STYLES } from './fun'
import type { FunStyle } from './fun'
import { lanesOf } from './funEdits'
import type { StyleId } from './styles'
import { T } from '../texts/fi'

export type WorldId = 'dancelab' | 'hitstudio' | 'vintage' | 'etno' | 'indie'

export interface World {
  id: WorldId
  name: string
  styles: StyleId[]
}

export const WORLDS: World[] = [
  { id: 'dancelab', name: T.worlds.dancelab, styles: ['diskopop', 'euroviisu', 'synthpop', 'futurebass', 'disko', 'dance'] },
  { id: 'hitstudio', name: T.worlds.hitstudio, styles: ['popballad', 'pop', 'purkkapop', 'rock', 'balladi'] },
  { id: 'vintage', name: T.worlds.vintage, styles: ['swingband', 'swing', 'bossa', 'dixie', 'jazzvalssi', 'swing68', 'blues68'] },
  {
    id: 'etno',
    name: T.worlds.etno,
    styles: ['folkband', 'folk', 'country', 'kantrivalssi', 'valssi', 'polkka', 'marssi', 'marssi68', 'pelimannivalssi', 'hidasvalssi', 'polska', 'sottiisi', 'jenkka'],
  },
  { id: 'indie', name: T.worlds.indie, styles: ['chillhop', 'porokyyti', 'jouluyo', 'sylvia', 'maakaunis', 'varpunen', 'taivassyli', 'kehtolaulu', 'tuutu68'] },
]

/** A dance style with options: some lane of its verse or chorus has alternatives. */
export function hasOptions(style: FunStyle): boolean {
  return [style.parts.verse, style.parts.chorus].some((p) => lanesOf(p).some((l) => l.lane.alts?.length))
}

/** The world's styles that have options, as dance styles (only the dance band's lanes have options yet). */
export function worldStyles(world: World): FunStyle[] {
  return FUN_STYLES.filter((s) => world.styles.includes(s.id) && hasOptions(s))
}

/** The worlds to show: those with a style that has options. */
export function shownWorlds(): World[] {
  return WORLDS.filter((w) => worldStyles(w).length > 0)
}
