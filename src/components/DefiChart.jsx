import { useMemo } from 'react'

// Small seeded PRNG so the chart looks the same on every render
function mulberry32(a) {
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// Animated price chart: candlesticks + glowing trend line + area fill.
// CSS uses --sy (scroll position, set in Layout) for a subtle parallax.
export default function DefiChart({ className = '', seed = 11 }) {
  const { candles, line, area, last } = useMemo(() => {
    const rnd = mulberry32(seed)
    const n = 48
    const step = 1440 / n
    let y = 300
    const candles = []
    const pts = []
    for (let i = 0; i < n; i++) {
      const x = step * i + step / 2
      const drift = -3.2 // upward trend (SVG y goes down)
      const o = y
      const c = Math.min(Math.max(y + drift + (rnd() - 0.5) * 70, 70), 360)
      const hi = Math.min(o, c) - rnd() * 22
      const lo = Math.max(o, c) + rnd() * 22
      candles.push({ x, o, c, hi, lo, up: c < o })
      pts.push([x, (o + c) / 2])
      y = c
    }
    const line = 'M' + pts.map(([x, yy]) => `${x.toFixed(1)},${yy.toFixed(1)}`).join(' L')
    const area = `${line} L${pts[pts.length - 1][0].toFixed(1)},420 L${pts[0][0].toFixed(1)},420Z`
    return { candles, line, area, last: pts[pts.length - 1], step }
  }, [seed])

  return (
    <svg className={`chart ${className}`} viewBox="0 0 1440 420" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="ch-area" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#14f195" stopOpacity="0.28" />
          <stop offset="1" stopColor="#14f195" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="ch-line" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#9945ff" />
          <stop offset="1" stopColor="#14f195" />
        </linearGradient>
      </defs>

      {[70, 140, 210, 280, 350].map((gy) => (
        <line key={gy} x1="0" x2="1440" y1={gy} y2={gy} stroke="#fff" strokeOpacity="0.06" strokeDasharray="3 9" vectorEffect="non-scaling-stroke" />
      ))}

      <g className="chart-candles">
        {candles.map((c, i) => (
          <g key={i} opacity="0.5" style={{ animationDelay: `${i * 25}ms` }} className="candle">
            <line x1={c.x} x2={c.x} y1={c.hi} y2={c.lo} stroke={c.up ? '#14f195' : '#ff4d8d'} strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
            <rect x={c.x - 6} y={Math.min(c.o, c.c)} width="12" height={Math.max(Math.abs(c.o - c.c), 3)} rx="2" fill={c.up ? '#14f195' : '#ff4d8d'} />
          </g>
        ))}
      </g>

      <path d={area} fill="url(#ch-area)" className="chart-area" />
      <path d={line} fill="none" stroke="url(#ch-line)" strokeWidth="3" strokeLinejoin="round" vectorEffect="non-scaling-stroke" className="chart-line" pathLength="1" />
      <circle cx={last[0]} cy={last[1]} r="6" fill="#14f195" className="chart-dot" />
    </svg>
  )
}
