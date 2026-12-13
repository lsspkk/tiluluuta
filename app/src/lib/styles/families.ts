/**
 * Style families on Tyyli (Task 90, ux-patterns § Tyyli): the 4/4 styles in five groups, each with
 * its lab (the banner that switches between them) and its look (the pictures' print style, docs/research/style-picker.md). Pure data.
 */
import type { WorldId } from './worlds'
import type { StyleId } from './styles'

export type FamilyId = 'tanssi' | 'pop' | 'jazz' | 'folk' | 'chill'

export interface Family {
  id: FamilyId
  /** Its lab (style world). */
  world: WorldId
  styles: StyleId[]
}

export const FAMILIES: Family[] = [
  { id: 'tanssi', world: 'dancelab', styles: ['diskopop', 'euroviisu', 'synthpop', 'futurebass', 'disko', 'dance'] },
  { id: 'pop', world: 'hitstudio', styles: ['pop', 'purkkapop', 'rock', 'balladi', 'popballad'] },
  { id: 'jazz', world: 'vintage', styles: ['swing', 'swingband', 'bossa'] },
  { id: 'folk', world: 'etno', styles: ['folk', 'folkband', 'country', 'sottiisi', 'jenkka'] },
  { id: 'chill', world: 'indie', styles: ['chillhop', 'porokyyti', 'sylvia', 'maakaunis'] },
]

/** The family a style belongs to; a style of no family (other time signatures) gets by look only. */
export function familyOfStyle(id: StyleId): Family | undefined {
  return FAMILIES.find((f) => f.styles.includes(id))
}

/** The look of styles outside the 4/4 families (waltzes, marches, 6/8): by genre. */
const LOOK_OF: Partial<Record<StyleId, FamilyId>> = {
  valssi: 'pop', kehtolaulu: 'chill', hidasvalssi: 'pop', kantrivalssi: 'folk', jazzvalssi: 'jazz', pelimannivalssi: 'folk', polska: 'folk',
  polkka: 'folk', marssi: 'folk', dixie: 'jazz', tuutu68: 'chill', jouluyo: 'chill', varpunen: 'chill', taivassyli: 'chill', swing68: 'jazz', blues68: 'jazz', marssi68: 'folk',
}

export function lookOf(id: StyleId): FamilyId {
  return familyOfStyle(id)?.id ?? LOOK_OF[id] ?? 'pop'
}
