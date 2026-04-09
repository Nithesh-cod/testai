import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import GlassCard from '../shared/GlassCard'

const COLORS = ['#30d158', '#ff453a', '#ffd60a', '#8892b0']

const customTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{ background: 'rgba(10,10,30,0.95)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: 8, padding: '8px 14px' }}>
      <p style={{ color: '#fff', fontSize: 13 }}>{payload[0].name}: <strong>{payload[0].value}</strong></p>
    </div>
  )
}

export default function TestHealthChart({ data }) {
  const chartData = [
    { name: 'Passed',  value: data?.passed  || 0 },
    { name: 'Failed',  value: data?.failed  || 0 },
    { name: 'Flaky',   value: data?.flaky   || 0 },
    { name: 'Skipped', value: data?.skipped || 0 },
  ].filter((d) => d.value > 0)

  return (
    <GlassCard style={{ padding: 20 }}>
      <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 600, color: '#fff', marginBottom: 16 }}>
        Test Health
      </h3>
      {chartData.length > 0 ? (
        <ResponsiveContainer width="100%" height={220}>
          <PieChart>
            <Pie data={chartData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={3} dataKey="value">
              {chartData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
            </Pie>
            <Tooltip content={customTooltip} />
            <Legend formatter={(v) => <span style={{ color: '#fff', fontSize: 12 }}>{v}</span>} />
          </PieChart>
        </ResponsiveContainer>
      ) : (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 200, color: 'rgba(255,255,255,0.25)', fontSize: 14 }}>
          No data yet — run some tests first
        </div>
      )}
    </GlassCard>
  )
}
