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

/** Ticks as in ../scales' TunerDial: minor every 5¢, major every 10¢, longest at 0 and ±50. */
const MINOR_TICKS = [-45, -35, -25, -15, -5, 5, 15, 25, 35, 45]
const MAJOR_TICKS = [-40, -30, -20, -10, 10, 20, 30, 40]
const KEY_TICKS = [-50, 0, 50]
/** Track: radius R, 22 wide, so it spans R − 11 … R + 11. Each tick runs inward from the outer edge. */
const TICK_STYLE = {
  minor: { inner: R + 1, width: 1, color: '#94a3b8' },
  major: { inner: R - 7, width: 1.6, color: '#64748b' },
  key: { inner: R - 20, width: 2.6, color: '#1e293b' },
}
const NEEDLE_LEN = R - 14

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
 * Tick marks, needle shape and the shaded hub follow the TunerDial of ../scales (MIT, same author);
 * the colours and the round dial are ours.
 */
export function TunerDial({ cents, accuracyCents }: TunerDialProps) {
  const clamped = Math.max(-MAX_CENTS, Math.min(MAX_CENTS, cents ?? 0))
  const needleDeg = (clamped / MAX_CENTS) * SWEEP
  const zone = (accuracyCents / MAX_CENTS) * SWEEP

  return (
    <svg viewBox="0 0 300 160" className="w-full max-w-sm" role="img" aria-label={T.viritin.dial}>
      <path d={arc(-SWEEP, SWEEP, R)} fill="none" stroke="#e2e8f0" strokeWidth={22} strokeLinecap="round" />
      <defs>
        <radialGradient id="tunerHub" cx="35%" cy="30%" r="65%">
          <stop offset="0%" stopColor="#b1bdcb" />
          <stop offset="100%" stopColor="#4f5d73" />
        </radialGradient>
      </defs>
      <path d={arc(-zone, zone, R)} fill="none" stroke="#22c55e" strokeWidth={22} />
      {(
        [
          [MINOR_TICKS, TICK_STYLE.minor],
          [MAJOR_TICKS, TICK_STYLE.major],
          [KEY_TICKS, TICK_STYLE.key],
        ] as const
      ).map(([ticks, style]) =>
        ticks.map((c) => {
          const deg = (c / MAX_CENTS) * SWEEP
          const a = point(deg, R + 11)
          const b = point(deg, style.inner)
          return (
            <line
              key={c}
              x1={a.x.toFixed(1)}
              y1={a.y.toFixed(1)}
              x2={b.x.toFixed(1)}
              y2={b.y.toFixed(1)}
              stroke={style.color}
              strokeWidth={style.width}
            />
          )
        }),
      )}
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
        {/* A tapered needle: straight up from the hub, pointed at the tip. */}
        <path
          d={`M ${CX - 3} ${CY} L ${CX + 3} ${CY} L ${CX + 3} ${CY - NEEDLE_LEN + 12} L ${CX} ${CY - NEEDLE_LEN} L ${CX - 3} ${CY - NEEDLE_LEN + 12} Z`}
          fill="#e85d90"
        />
      </g>
      <circle cx={CX} cy={CY} r={8} fill="url(#tunerHub)" />
    </svg>
  )
}
