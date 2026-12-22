import { useEffect, useRef } from 'react'
import { getPosition, subscribePosition } from '../../lib/audio/player'
import type { MarkerLook } from '../../stores/markerStore'

interface PlayCursorProps {
  /** The moving list of rows the cursor sits in; beat cells carry `data-beat`, rows `data-row`. */
  list: React.RefObject<HTMLDivElement | null>
  meter: number
  marker: MarkerLook
  /** One beat in seconds: the ball travels one beat's width in this time. */
  beatSeconds: number
  /** A new row starts playing (the sheet window moves). */
  onRow: (row: number) => void
  /** One bar's width, px: when it changes the beats move, and the resting cursor with them. */
  barWidth: number
  /** Stopped: the song beat Play will start from; the cursor rests there, not moving (Task 116). */
  rest?: number
}

/** The ball's hop, from the earlier CSS keyframes: up 10 px at half a beat, land on the next beat. */
const HOP: Keyframe[] = [
  { transform: 'translateY(0)', easing: 'cubic-bezier(0.2, 0.7, 0.4, 1)' },
  { transform: 'translateY(-10px)', offset: 0.5, easing: 'cubic-bezier(0.6, 0, 0.8, 0.3)' },
  { transform: 'translateY(0)' },
]

/**
 * The playing beat over a static sheet (Task 62, docs/dev/player-performance.md): one bar tint, one
 * SVG ball and one beat light, made once and moved with transform by the player's beat callback.
 * No React render per beat; the ball's hop runs on the compositor (Web Animations API).
 */
export function PlayCursor({ list, meter, marker, beatSeconds, onRow, barWidth, rest }: PlayCursorProps) {
  const tint = useRef<HTMLDivElement>(null)
  const ball = useRef<HTMLDivElement>(null)
  const hop = useRef<SVGSVGElement>(null)
  const light = useRef<HTMLDivElement>(null)
  // Read on each beat without re-subscribing.
  const live = useRef({ beatSeconds, onRow, marker })
  live.current = { beatSeconds, onRow, marker }
  /** Draws the cursor on a song beat (set by the effect below); `still`: no ball travel or hop. */
  const drawAt = useRef<(beat: number | null, still: boolean) => void>(() => {})

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let lit: HTMLElement | null = null
    let row = -1
    const hide = () => {
      for (const el of [tint.current, ball.current, light.current]) el?.classList.add('opacity-0')
      if (lit) lit.style.color = ''
      lit = null
    }
    hide()
    const draw = (songBeat: number | null, still: boolean) => {
      const root = list.current
      if (songBeat === null || !root) return hide()
      const cell = root.querySelector<HTMLElement>(`[data-beat="${songBeat}"]`)
      const bar = cell?.parentElement
      if (!cell || !bar) return hide()
      const { marker: look, beatSeconds: beat, onRow: rowChanged } = live.current
      const origin = root.getBoundingClientRect()
      const b = bar.getBoundingClientRect()
      const c = cell.getBoundingClientRect()
      const bx = b.left - origin.left
      const by = b.top - origin.top
      const cx = c.left - origin.left

      // The bar tint: moved, and resized only when the bar size changes.
      const t = tint.current
      if (t) {
        if (t.offsetWidth !== Math.round(b.width)) t.style.width = `${b.width}px`
        if (t.offsetHeight !== Math.round(b.height)) t.style.height = `${b.height}px`
        // The beat lights stand under the bar's own beats, which are not always even (fitBar).
        t.style.gridTemplateColumns = bar.style.gridTemplateColumns
        t.style.transform = `translate(${bx}px, ${by}px)`
        t.classList.remove('opacity-0')
      }
      // The chord on this beat in the highlight colour (every look).
      if (lit) lit.style.color = ''
      lit = cell.firstElementChild as HTMLElement | null
      if (lit) lit.style.color = 'var(--color-highlight)'

      const ballEl = ball.current
      if (ballEl) {
        if (look === 'ball') {
          ballEl.classList.remove('opacity-0')
          // The 18 px ball sits over the beat's chord (its centre 13 px in, 5 px above the bar).
          const from = `translate(${cx + 4}px, ${by - 14}px)`
          const to = `translate(${cx + c.width + 4}px, ${by - 14}px)`
          if (reduce || still) ballEl.style.transform = from
          else {
            ballEl.animate([{ transform: from }, { transform: to }], { duration: beat * 1000, easing: 'linear', fill: 'forwards' })
            hop.current?.animate(HOP, { duration: beat * 1000 })
          }
        } else ballEl.classList.add('opacity-0')
      }
      const l = light.current
      if (l) {
        if (look === 'lights') {
          l.style.transform = `translate(${cx + 8}px, ${by + b.height - 8}px)`
          l.classList.remove('opacity-0')
        } else l.classList.add('opacity-0')
      }

      const r = Number(cell.closest<HTMLElement>('[data-row]')?.dataset.row ?? -1)
      if (r !== row) {
        row = r
        rowChanged(r)
      }
    }
    drawAt.current = draw
    return subscribePosition((p) => draw(p && p.bar >= 0 ? p.bar * meter + p.beat : null, false))
  }, [list, meter])

  // Stopped with a start chosen: the cursor rests on it (redrawn when it or the look changes).
  useEffect(() => {
    if (rest !== undefined && !getPosition()) drawAt.current(rest, true)
  }, [rest, marker, barWidth])

  return (
    <>
      <div ref={tint} className="pointer-events-none absolute top-0 left-0 grid bg-highlight/15 opacity-0 will-change-transform">
        {/* Valot: one dim light per beat under the bar; the lit one moves over them */}
        {marker === 'lights' &&
          Array.from({ length: meter }, (_, i) => (
            <span key={i} className="relative">
              <span className="absolute bottom-0.5 left-2 h-1.5 w-1.5 rounded-full bg-ink/20" />
            </span>
          ))}
      </div>
      <div ref={light} className="pointer-events-none absolute top-0 left-0 h-1.5 w-1.5 rounded-full bg-highlight opacity-0 will-change-transform" />
      <div ref={ball} className="pointer-events-none absolute top-0 left-0 opacity-0 will-change-transform">
        {/* The glow is an SVG gradient drawn once into the ball's layer, never animated */}
        <svg ref={hop} width="18" height="18" viewBox="0 0 18 18" className="text-highlight" aria-hidden>
          <defs>
            <radialGradient id="play-ball-glow">
              <stop offset="0.45" stopColor="currentColor" stopOpacity="0.6" />
              <stop offset="1" stopColor="currentColor" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="9" cy="9" r="9" fill="url(#play-ball-glow)" />
          <circle cx="9" cy="9" r="5" fill="currentColor" />
        </svg>
      </div>
    </>
  )
}
