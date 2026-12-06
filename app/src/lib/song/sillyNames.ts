/**
 * Silly Finnish song names: adjective + noun, e.g. "Pörröinen Pulla" or "Hupsu Hyrrä".
 * Nouns are cakes, sweets, breads, animals and toys; the word lists live in lib/texts/fi.ts
 * (sources in their comments) so the human checks them with the other texts.
 * When an adjective with the noun's first letter exists, it is usually picked (alliteration).
 */
import { T } from '../texts/fi'

const words = (list: string) => list.split(',').map((w) => w.trim()).filter(Boolean)

const ADJECTIVES = words(T.names.adjectives)
const NOUNS = [T.names.cakes, T.names.sweets, T.names.breads, T.names.animals, T.names.toys].flatMap(words)

const pick = <W,>(list: W[]): W => list[Math.floor(Math.random() * list.length)]

/** A new random silly name, different from `previous` when given. */
export function sillyName(previous?: string): string {
  for (let i = 0; i < 10; i++) {
    const noun = pick(NOUNS)
    const sameLetter = ADJECTIVES.filter((a) => a[0] === noun[0])
    const adjective = sameLetter.length && Math.random() < 0.7 ? pick(sameLetter) : pick(ADJECTIVES)
    const name = `${adjective} ${noun}`
    if (name !== previous) return name
  }
  return 'Pörröinen Pulla'
}
