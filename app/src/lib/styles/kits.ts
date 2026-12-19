/**
 * The labs' drum kits (Task 109): each 4/4 family on Tyyli but Tanssi plays its own kit, rendered
 * with its lab's mixing (scripts/render-fun-sounds.py --kits, docs/theory-book/drum-sound.yaml).
 * A style names kit pieces (akick, asnare …); here a piece becomes the kit's sample name
 * (`pop.akick`) when the family's kit has it, else the shared sample. Pure.
 */
import type { FamilyId } from './families'

/** The pieces each lab's kit has (app/public/sounds/fun/drums/<family>/<piece>.m4a). */
export const KIT_PIECES: Partial<Record<FamilyId, readonly string[]>> = {
  pop: ['akick', 'asnare', 'ahat', 'ahatOpen', 'acrash', 'ride', 'rim', 'brush', 'kickSoft', 'kickRound', 'tomHi', 'tomMid', 'tomLow'],
  jazz: ['akick', 'kickSoft', 'asnare', 'ahat', 'hatPedal', 'ride', 'acrash', 'rim', 'brush', 'tomHi', 'tomMid', 'tomLow'],
  folk: ['akick', 'kickSoft', 'asnare', 'ahat', 'hatPedal', 'acrash', 'rim', 'brush', 'tomHi', 'tomMid', 'tomLow'],
  chill: ['lkick', 'lsnare', 'lhat', 'kickSoft', 'rim', 'brush', 'acrash', 'tomHi', 'tomMid', 'tomLow'],
}

/** The sample a family's style plays for a kit piece. */
export function kitHit(family: FamilyId, piece: string): string {
  return KIT_PIECES[family]?.includes(piece) ? `${family}.${piece}` : piece
}

/** Whether the family's kit has a piece (toms: only the labs' kits). */
export const kitHas = (family: FamilyId, piece: string): boolean => KIT_PIECES[family]?.includes(piece) ?? false

/** A sample name without its kit (`pop.akick` → `akick`): levels and hi-hat chokes go by the piece. */
export const pieceOf = (sample: string): string => sample.slice(sample.indexOf('.') + 1)
