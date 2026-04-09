import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Cell, ResponsiveContainer, ReferenceLine } from 'recharts'

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  const score = payload[0].value
  const color = score >= 0.7 ? '#ff453a' : score >= 0.4 ? '#ffd60a' : '#30d158'
  return (
    <div style={{
      background: 'rgba(10,10,30,0.92)', border: `1px solid ${color}44`,
      borderRadius: 10, padding: '8px 12px', backdropFilter: 'blur(16px)',
    }}>
      <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 11, marginBottom: 4 }}>{label}</p>
      <p style={{ color, fontWeight: 600, fontSize: 13 }}>
        Flakiness: <span style={{ color: '#fff' }}>{Math.round(score * 100)}%</span>
      </p>
    </div>
  )
}

export default function FlakinessBarChart({ data = [] }) {
  const filled = data.length > 0
    ? data.map((d) => ({
        name: (d.test_cases?.title || d.name || 'Test').substring(0, 14),
        score: +(d.flakiness_score || d.score || 0).toFixed(3),
      }))
    : Array.from({ length: 5 }, (_, i) => ({ name: `Test ${i + 1}`, score: 0 }))

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={filled} margin={{ top: 5, right: 10, left: -20, bottom: 0 }} layout="vertical" barCategoryGap="20%">
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" horizontal={false} />
        <XAxis type="number" domain={[0, 1]} tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} axisLine={false} tickLine={false}
          tickFormatter={(v) => `${Math.round(v * 100)}%`} />
        <YAxis type="category" dataKey="name" tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 11 }} axisLine={false} tickLine={false} width={80} />
        <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.04)' }} />
        <ReferenceLine x={0.3} stroke="rgba(255,214,10,0.3)" strokeDasharray="4 4" />
        <ReferenceLine x={0.7} stroke="rgba(255,69,58,0.3)" strokeDasharray="4 4" />
        <Bar dataKey="score" radius={[0, 6, 6, 0]}>
          {filled.map((d, i) => {
            const color = d.score >= 0.7 ? '#ff453a' : d.score >= 0.4 ? '#ffd60a' : '#30d158'
            return <Cell key={i} fill={color} />
          })}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}
