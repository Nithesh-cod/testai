import GlassCard from '../shared/GlassCard'

export default function FailurePrediction({ probability = 0, testName }) {
  const pct = Math.round((probability || 0) * 100)
  const color = pct > 70 ? '#ff453a' : pct > 40 ? '#ffd60a' : '#30d158'
  const radius = 54
  const circ = 2 * Math.PI * radius
  const dash = (pct / 100) * circ

  return (
    <GlassCard style={{ padding: 20, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 600, color: '#fff', marginBottom: 16, alignSelf: 'flex-start' }}>
        Failure Risk
      </h3>
      <svg width="140" height="140" viewBox="0 0 140 140">
        <circle cx="70" cy="70" r={radius} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="10" />
        <circle
          cx="70" cy="70" r={radius} fill="none" stroke={color} strokeWidth="10"
          strokeDasharray={`${dash} ${circ - dash}`} strokeLinecap="round"
          transform="rotate(-90 70 70)"
          style={{ filter: `drop-shadow(0 0 8px ${color})`, transition: 'stroke-dasharray 0.6s ease' }}
        />
        <text x="70" y="68" textAnchor="middle" fill="white" fontSize="26" fontFamily="Space Grotesk" fontWeight="700">{pct}%</text>
        <text x="70" y="86" textAnchor="middle" fill="rgba(255,255,255,0.45)" fontSize="11" fontFamily="DM Sans">risk</text>
      </svg>
      {testName && (
        <p style={{ fontSize: 12, marginTop: 8, color: 'rgba(255,255,255,0.4)', textAlign: 'center' }}>
          {testName}
        </p>
      )}
      <div style={{ marginTop: 12, fontSize: 12, textAlign: 'center', color: pct > 70 ? '#ff453a' : pct > 40 ? '#ffd60a' : '#30d158' }}>
        {pct > 70 ? '⚠ High risk — review before running' : pct > 40 ? '~ Moderate risk' : '✓ Low risk'}
      </div>
    </GlassCard>
  )
}
