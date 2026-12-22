/**
 * A listening topic (dev only): one thing to listen to and adjust in the listening room
 * (/listen.html). Add a topic for every major music change: a file in src/lab/topics/ and a line
 * in topics/index.ts (docs/audio/listening-room.md).
 */
import type { StyleId } from '../lib/styles/styles'
import type { Controls } from './controls'

export interface Topic {
  /** The URL's hash (/listen.html#guitar) and the JSON's `topic`. */
  id: string
  title: string
  /** One or two sentences: what to listen for, what to compare. */
  howTo: string
  /** Rules in plain words, shown as a list over the bar-by-bar list, which then opens by itself. */
  rules?: string[]
  /** The styles offered; none = every style. */
  styles?: StyleId[]
  /** The test songs offered (names in songs.ts); none = every song. */
  songs?: string[]
  /**
   * Builds the controls. Called again when the style changes, with that arrangement's lanes.
   * A control's key is the code path it changes ("dampTune.pickMs").
   */
  controls(ui: Controls, lanes: string[]): void
  /** The lanes heard (read on every change); none = every lane. */
  plays?(lane: string): boolean
  /** The code's values this topic adjusts, whole, for the JSON (to paste into the code). */
  values?(): Record<string, unknown>
}
