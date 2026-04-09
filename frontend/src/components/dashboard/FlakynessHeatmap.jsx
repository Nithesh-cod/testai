import GlassCard from '../shared/GlassCard'

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

function getColor(score) {
  if (!score) return 'rgba(255,255,255,0.06)'
  if (score > 0.6) return 'rgba(255,69,58,0.7)'
  if (score > 0.3) return 'rgba(255,214,10,0.6)'
  if (score > 0.1) return 'rgba(255,159,10,0.5)'
  return 'rgba(48,209,88,0.4)'
}

export default function FlakynessHeatmap({ data = [] }) {
  return (
    <GlassCard style={{ padding: 20 }}>
      <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 600, color: '#fff', marginBottom: 16 }}>
        Flakiness Heatmap (7-day)
      </h3>
      <div style={{ display: 'flex', gap: 6 }}>
        {DAYS.map((day, di) => (
          <div key={day} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span style={{ fontSize: 11, textAlign: 'center', color: 'rgba(255,255,255,0.35)' }}>{day}</span>
            {(data[di] || Array(5).fill(0)).slice(0, 5).map((score, si) => (
              <div
                key={si}
                title={`Score: ${((score || 0) * 100).toFixed(0)}%`}
                style={{ height: 28, borderRadius: 4, background: getColor(score), transition: 'all 0.2s' }}
              />
            ))}
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: 12 }}>
        {[
          { label: 'Stable',    color: 'rgba(48,209,88,0.4)' },
          { label: 'Slightly',  color: 'rgba(255,159,10,0.5)' },
          { label: 'Flaky',     color: 'rgba(255,214,10,0.6)' },
          { label: 'High',      color: 'rgba(255,69,58,0.7)' },
        ].map(({ label, color }) => (
          <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <div style={{ width: 12, height: 12, borderRadius: 2, background: color }} />
            <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.45)' }}>{label}</span>
          </div>
        ))}
      </div>
    </GlassCard>
  )
}
