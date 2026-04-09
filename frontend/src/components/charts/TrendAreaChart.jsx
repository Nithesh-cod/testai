import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{
      background: 'rgba(10,10,30,0.92)', border: '1px solid rgba(0,245,255,0.25)',
      borderRadius: 12, padding: '10px 14px', backdropFilter: 'blur(16px)',
    }}>
      <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 11, marginBottom: 6 }}>{label}</p>
      {payload.map((p) => (
        <p key={p.dataKey} style={{ color: p.color, fontSize: 13, fontWeight: 600, margin: '2px 0' }}>
          {p.name}: <span style={{ color: '#fff' }}>{p.value}</span>
        </p>
      ))}
    </div>
  )
}

export default function TrendAreaChart({ data = [] }) {
  const filled = data.length > 0 ? data : Array.from({ length: 7 }, (_, i) => ({
    day: ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][i],
    passed: 0, failed: 0, flaky: 0,
  }))

  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={filled} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
        <defs>
          <linearGradient id="gradPassed" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#30d158" stopOpacity={0.4} />
            <stop offset="95%" stopColor="#30d158" stopOpacity={0.02} />
          </linearGradient>
          <linearGradient id="gradFailed" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#ff453a" stopOpacity={0.35} />
            <stop offset="95%" stopColor="#ff453a" stopOpacity={0.02} />
          </linearGradient>
          <linearGradient id="gradFlaky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#ffd60a" stopOpacity={0.3} />
            <stop offset="95%" stopColor="#ffd60a" stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
        <XAxis dataKey="day" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} axisLine={false} tickLine={false} />
        <Tooltip content={<CustomTooltip />} />
        <Legend wrapperStyle={{ fontSize: 12, color: 'rgba(255,255,255,0.5)', paddingTop: 8 }} />
        <Area type="monotone" dataKey="passed" name="Passed" stroke="#30d158" strokeWidth={2} fill="url(#gradPassed)" dot={false} activeDot={{ r: 4, fill: '#30d158' }} />
        <Area type="monotone" dataKey="failed" name="Failed" stroke="#ff453a" strokeWidth={2} fill="url(#gradFailed)" dot={false} activeDot={{ r: 4, fill: '#ff453a' }} />
        <Area type="monotone" dataKey="flaky" name="Flaky" stroke="#ffd60a" strokeWidth={2} fill="url(#gradFlaky)" dot={false} activeDot={{ r: 4, fill: '#ffd60a' }} />
      </AreaChart>
    </ResponsiveContainer>
  )
}
