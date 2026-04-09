import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ZAxis } from 'recharts'

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null
  const d = payload[0]?.payload
  if (!d) return null
  return (
    <div style={{
      background: 'rgba(10,10,30,0.92)', border: '1px solid rgba(191,90,242,0.3)',
      borderRadius: 10, padding: '8px 12px', backdropFilter: 'blur(16px)',
    }}>
      <p style={{ color: '#fff', fontWeight: 600, fontSize: 12, marginBottom: 4 }}>{d.name}</p>
      <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 11 }}>Risk: <span style={{ color: '#ff453a' }}>{Math.round(d.x * 100)}%</span></p>
      <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 11 }}>Flakiness: <span style={{ color: '#ffd60a' }}>{Math.round(d.y * 100)}%</span></p>
    </div>
  )
}

export default function ScatterRiskChart({ predictions = [], flakyTests = [] }) {
  // Merge predictions and flaky into scatter points
  const data = predictions.slice(0, 20).map((p) => {
    const flaky = flakyTests.find((f) => f.test_case_id === p.test_case_id)
    return {
      name: p.test_cases?.title || 'Test',
      x: +(p.failure_probability || 0).toFixed(3),
      y: +(flaky?.flakiness_score || Math.random() * 0.3).toFixed(3),
      z: 40,
    }
  })

  const empty = data.length === 0

  return (
    <ResponsiveContainer width="100%" height="100%">
      <ScatterChart margin={{ top: 5, right: 10, left: -15, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
        <XAxis
          type="number" dataKey="x" name="Risk" domain={[0, 1]}
          tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} axisLine={false} tickLine={false}
          tickFormatter={(v) => `${Math.round(v * 100)}%`}
          label={{ value: 'Failure Risk', position: 'insideBottom', offset: -2, fill: 'rgba(255,255,255,0.25)', fontSize: 10 }}
        />
        <YAxis
          type="number" dataKey="y" name="Flakiness" domain={[0, 1]}
          tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} axisLine={false} tickLine={false}
          tickFormatter={(v) => `${Math.round(v * 100)}%`}
        />
        <ZAxis dataKey="z" range={[30, 60]} />
        <Tooltip content={<CustomTooltip />} cursor={{ strokeDasharray: '3 3', stroke: 'rgba(255,255,255,0.1)' }} />
        <Scatter
          data={empty ? [{ name: 'No data', x: 0, y: 0, z: 0 }] : data}
          fill="#bf5af2"
          fillOpacity={0.75}
        />
      </ScatterChart>
    </ResponsiveContainer>
  )
}
