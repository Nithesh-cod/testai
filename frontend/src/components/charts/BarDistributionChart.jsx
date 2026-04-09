import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Cell, ResponsiveContainer } from 'recharts'

const COLORS = ['#00f5ff', '#bf5af2', '#30d158', '#ffd60a', '#ff453a', '#ff9f0a', '#00c8d4', '#64d2ff']

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{
      background: 'rgba(10,10,30,0.92)', border: '1px solid rgba(255,255,255,0.15)',
      borderRadius: 10, padding: '8px 12px', backdropFilter: 'blur(16px)',
    }}>
      <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 11, marginBottom: 4 }}>{label}</p>
      <p style={{ color: payload[0].fill, fontWeight: 600, fontSize: 13 }}>
        Count: <span style={{ color: '#fff' }}>{payload[0].value}</span>
      </p>
    </div>
  )
}

export default function BarDistributionChart({ data = [] }) {
  const filled = data.length > 0 ? data : [
    { name: 'functional', count: 0 },
    { name: 'e2e', count: 0 },
    { name: 'api', count: 0 },
    { name: 'unit', count: 0 },
  ]

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={filled} margin={{ top: 5, right: 10, left: -20, bottom: 0 }} barCategoryGap="30%">
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
        <XAxis
          dataKey="name"
          tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }}
          axisLine={false} tickLine={false}
          tickFormatter={(v) => v.length > 8 ? v.substring(0, 7) + '…' : v}
        />
        <YAxis tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} axisLine={false} tickLine={false} />
        <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.04)' }} />
        <Bar dataKey="count" radius={[6, 6, 0, 0]}>
          {filled.map((_, i) => (
            <Cell key={`cell-${i}`} fill={COLORS[i % COLORS.length]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}
