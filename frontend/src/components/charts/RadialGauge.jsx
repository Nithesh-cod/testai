import { RadialBarChart, RadialBar, ResponsiveContainer } from 'recharts'

export default function RadialGauge({ value = 0, label = 'Pass Rate', color = '#30d158', size = 160 }) {
  const pct = Math.max(0, Math.min(100, value))
  const data = [{ value: pct, fill: color }, { value: 100 - pct, fill: 'rgba(255,255,255,0.06)' }]

  const getColor = (v) => {
    if (v >= 80) return '#30d158'
    if (v >= 60) return '#ffd60a'
    return '#ff453a'
  }

  const resolvedColor = color === 'auto' ? getColor(pct) : color

  return (
    <div style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
      <ResponsiveContainer width="100%" height="100%">
        <RadialBarChart
          cx="50%" cy="50%"
          innerRadius="65%" outerRadius="90%"
          startAngle={220} endAngle={-40}
          data={[{ value: pct, fill: resolvedColor }, { value: 100 - pct, fill: 'rgba(255,255,255,0.06)' }]}
          barSize={10}
        >
          <RadialBar dataKey="value" cornerRadius={6} background={false} />
        </RadialBarChart>
      </ResponsiveContainer>
      <div style={{
        position: 'absolute', top: '50%', left: '50%',
        transform: 'translate(-50%, -50%)', textAlign: 'center',
      }}>
        <div style={{ fontSize: size * 0.2, fontWeight: 800, color: resolvedColor, lineHeight: 1, fontFamily: 'var(--font-display)' }}>
          {pct}%
        </div>
        <div style={{ fontSize: size * 0.09, color: 'rgba(255,255,255,0.4)', marginTop: 2, whiteSpace: 'nowrap' }}>
          {label}
        </div>
      </div>
    </div>
  )
}
