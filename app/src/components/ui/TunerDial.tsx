import { T } from '../../lib/texts/fi'

interface TunerDialProps {
  /** Cents from the nearest note, −50..50, or null when nothing is heard. */
  cents: number | null
  /** Half-width of the green "in tune" zone, in cents. */
  accuracyCents: number
}

const MAX_CENTS = 50
const SWEEP = 60 // ±50 cents → ±60° from straight up
const CX = 150
const CY = 140
const R = 120

const point = (deg: number, r: number) => {
  const rad = ((deg - 90) * Math.PI) / 180
  return { x: CX + r * Math.cos(rad), y: CY + r * Math.sin(rad) }
}

const arc = (fromDeg: number, toDeg: number, r: number) => {
  const a = point(fromDeg, r)
  const b = point(toDeg, r)
  return `M ${a.x.toFixed(1)} ${a.y.toFixed(1)} A ${r} ${r} 0 0 1 ${b.x.toFixed(1)} ${b.y.toFixed(1)}`
}

/**
 * Half-round needle gauge: flat on the left, sharp on the right, a green zone in the middle.
 * A simpler take on the TunerDial of ../scales (MIT, same author).
 */
export function TunerDial({ cents, accuracyCents }: TunerDialProps) {
  const clamped = Math.max(-MAX_CENTS, Math.min(MAX_CENTS, cents ?? 0))
  const needleDeg = (clamped / MAX_CENTS) * SWEEP
  const zone = (accuracyCents / MAX_CENTS) * SWEEP
  const tip = point(0, R - 14)

  return (
    <svg viewBox="0 0 300 160" className="w-full max-w-sm" role="img" aria-label={T.viritin.dial}>
      <path d={arc(-SWEEP, SWEEP, R)} fill="none" stroke="#e2e8f0" strokeWidth={22} strokeLinecap="round" />
      <path d={arc(-zone, zone, R)} fill="none" stroke="#22c55e" strokeWidth={22} />
      <text x={point(-SWEEP - 12, R).x} y={point(-SWEEP - 12, R).y + 10} fontSize={28} textAnchor="middle" fill="#64748b">
        ♭
      </text>
      <text x={point(SWEEP + 12, R).x} y={point(SWEEP + 12, R).y + 10} fontSize={28} textAnchor="middle" fill="#64748b">
        ♯
      </text>
      <g
        transform={`rotate(${needleDeg.toFixed(1)} ${CX} ${CY})`}
        className={`transition-transform duration-300 ease-out ${cents == null ? 'opacity-30' : ''}`}
      >
        <line x1={CX} y1={CY} x2={tip.x} y2={tip.y} stroke="#e85d90" strokeWidth={6} strokeLinecap="round" />
      </g>
      <circle cx={CX} cy={CY} r={11} fill="#1e293b" />
    </svg>
  )
}
