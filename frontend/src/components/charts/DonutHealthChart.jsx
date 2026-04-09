import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts'

const COLORS = ['#30d158', '#ff453a', '#ffd60a', '#00f5ff']
const LABELS = ['Passed', 'Failed', 'Flaky', 'Skipped']

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null
  const item = payload[0]
  return (
    <div style={{
      background: 'rgba(10,10,30,0.92)', border: '1px solid rgba(255,255,255,0.15)',
      borderRadius: 10, padding: '8px 12px', backdropFilter: 'blur(16px)',
    }}>
      <p style={{ color: item.payload.fill, fontWeight: 600, fontSize: 13 }}>
        {item.name}: <span style={{ color: '#fff' }}>{item.value}</span>
      </p>
    </div>
  )
}

const renderCustomLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
  if (percent < 0.05) return null
  const RADIAN = Math.PI / 180
  const r = innerRadius + (outerRadius - innerRadius) * 0.5
  const x = cx + r * Math.cos(-midAngle * RADIAN)
  const y = cy + r * Math.sin(-midAngle * RADIAN)
  return (
    <text x={x} y={y} fill="rgba(255,255,255,0.9)" textAnchor="middle" dominantBaseline="central" fontSize={12} fontWeight={700}>
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  )
}

export default function DonutHealthChart({ data }) {
  const chartData = data
    ? [
        { name: 'Passed', value: data.passed || 0 },
        { name: 'Failed', value: data.failed || 0 },
        { name: 'Flaky', value: data.flaky || 0 },
        { name: 'Skipped', value: data.skipped || 0 },
      ].filter((d) => d.value > 0)
    : [{ name: 'No Data', value: 1 }]

  const total = chartData.reduce((s, d) => s + d.value, 0)
  const isEmpty = !data || total === 0

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={isEmpty ? [{ name: 'No Data', value: 1 }] : chartData}
            cx="50%" cy="50%"
            innerRadius="55%" outerRadius="80%"
            paddingAngle={isEmpty ? 0 : 3}
            dataKey="value"
            labelLine={false}
            label={isEmpty ? undefined : renderCustomLabel}
          >
            {(isEmpty ? [{ name: 'No Data', value: 1 }] : chartData).map((entry, i) => (
              <Cell
                key={`cell-${i}`}
                fill={isEmpty ? 'rgba(255,255,255,0.08)' : COLORS[LABELS.indexOf(entry.name)] || COLORS[i % COLORS.length]}
                stroke="transparent"
              />
            ))}
          </Pie>
          {!isEmpty && <Tooltip content={<CustomTooltip />} />}
          {!isEmpty && (
            <Legend
              wrapperStyle={{ fontSize: 11, color: 'rgba(255,255,255,0.5)' }}
              iconType="circle" iconSize={8}
            />
          )}
        </PieChart>
      </ResponsiveContainer>
      {/* Center label */}
      <div style={{
        position: 'absolute', top: '50%', left: '50%',
        transform: 'translate(-50%, -50%)',
        textAlign: 'center', pointerEvents: 'none',
        marginTop: isEmpty ? 0 : -12,
      }}>
        {isEmpty ? (
          <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.25)' }}>No data</span>
        ) : (
          <>
            <div style={{ fontSize: 22, fontWeight: 700, color: '#fff', lineHeight: 1 }}>{total}</div>
            <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.4)', marginTop: 2 }}>Tests</div>
          </>
        )}
      </div>
    </div>
  )
}
