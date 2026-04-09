import GlassCard from '../shared/GlassCard'

export default function MetricCard({ title, value, subtitle, icon, trend, color = '#00f5ff' }) {
  return (
    <GlassCard style={{ padding: 20 }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 12 }}>
        <span style={{ fontSize: 28 }}>{icon}</span>
        {trend !== undefined && (
          <span style={{
            fontSize: 12, padding: '3px 8px', borderRadius: 20, fontWeight: 600,
            background: trend >= 0 ? 'rgba(48,209,88,0.15)' : 'rgba(255,69,58,0.15)',
            color: trend >= 0 ? '#30d158' : '#ff453a',
            border: `1px solid ${trend >= 0 ? 'rgba(48,209,88,0.3)' : 'rgba(255,69,58,0.3)'}`,
          }}>
            {trend >= 0 ? '↑' : '↓'} {Math.abs(trend)}%
          </span>
        )}
      </div>
      <div style={{ fontFamily: 'var(--font-display)', fontSize: 32, fontWeight: 700, color, marginBottom: 4, lineHeight: 1 }}>
        {value}
      </div>
      <div style={{ fontFamily: 'var(--font-display)', fontWeight: 600, color: 'rgba(255,255,255,0.8)', fontSize: 14, marginBottom: 2 }}>
        {title}
      </div>
      {subtitle && (
        <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.35)' }}>{subtitle}</div>
      )}
    </GlassCard>
  )
}
