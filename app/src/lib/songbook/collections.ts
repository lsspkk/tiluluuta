/**
 * The collections the app ships ("Sointulappuja netistä", Task 93), in display order. Read-only
 * data: a song is copied out with toSong(). Files and format: docs/patterns/songbook-format.md.
 */
import type { Collection } from './songbook'
import { checkCollection } from './songbook'
import joululaulut from './collections/joululaulut.json'
import pop from './collections/pop.json'
import jazz from './collections/jazz.json'

/** Every collection file, checked or not (the unit test checks each). */
export const SHIPPED = [joululaulut as Collection, pop as Collection, jazz as Collection]

/** The collections that pass the format check; a broken one is left out and named in the console. */
export const COLLECTIONS: Collection[] = SHIPPED.filter((c) => {
  const problems = checkCollection(c)
  if (problems.length) console.error(`songbook ${c.id}:`, problems)
  return problems.length === 0
})

export function getCollection(id: string | null | undefined): Collection | undefined {
  return COLLECTIONS.find((c) => c.id === id)
}
