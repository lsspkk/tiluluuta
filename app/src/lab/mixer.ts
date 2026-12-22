/**
 * The room's mixer (Task 157; the user 2026-12-20: "listening room could have that same equalizer
 * that we have, i could use it and tell you the volume levels"): the app's mixer (Task 118, Soitto)
 * in the room. A vertical fader per channel (the kit and each instrument), 0–10, 5 normal, as
 * lib/audio/mix.ts measures it (3 dB a step down, 0.8 up), applied to the band while it plays, kept
 * per style on the device, and in the report as levels and dB, so Claude can set the style's levels.
 */
import { setFunMix } from '../lib/audio/funBand'
import { DRUMS_CHANNEL, levelGain, MIX_MAX, MIX_NORMAL, type Levels } from '../lib/audio/mix'

const MIX_KEY = 'tiluluuta.listen.mix'
const mixes: Record<string, Levels> = JSON.parse(localStorage.getItem(MIX_KEY) ?? '{}')

const db = (level: number) => {
  const g = levelGain(level)
  return g === 0 ? 'off' : `${g >= 1 ? '+' : ''}${(20 * Math.log10(g)).toFixed(1)} dB`
}

/** The style's levels heard now (normal where not moved). */
export function applyMix(style: string): void {
  setFunMix(mixes[style] ?? {})
}

/** The report's part: the channels moved from normal, as level and dB. */
export function mixReport(style: string): Record<string, string> | undefined {
  const moved = Object.entries(mixes[style] ?? {}).filter(([, v]) => v !== MIX_NORMAL)
  return moved.length ? Object.fromEntries(moved.map(([k, v]) => [k, `${v} (${db(v)})`])) : undefined
}

/** The faders of this style's channels: the kit first, then each instrument. */
export function showMixer(box: HTMLElement, style: string, lanes: string[], changed: () => void): void {
  const channels = [DRUMS_CHANNEL, ...lanes.filter((l) => l !== DRUMS_CHANNEL && l !== 'pump')]
  const levels = (mixes[style] ??= {})
  const faders = channels.map((name) => {
    const card = document.createElement('label')
    card.className = 'fader'
    const input = document.createElement('input')
    input.type = 'range'
    input.min = '0'
    input.max = String(MIX_MAX)
    input.step = '0.5'
    input.value = String(levels[name] ?? MIX_NORMAL)
    const out = document.createElement('span')
    out.className = 'out'
    const show = () => (out.textContent = `${input.value} · ${db(Number(input.value))}`)
    show()
    input.oninput = () => {
      levels[name] = Number(input.value)
      localStorage.setItem(MIX_KEY, JSON.stringify(mixes))
      setFunMix(levels)
      show()
      changed()
    }
    const label = document.createElement('span')
    label.className = 'name'
    label.textContent = name
    card.append(input, out, label)
    return card
  })
  box.replaceChildren(...faders)
}
